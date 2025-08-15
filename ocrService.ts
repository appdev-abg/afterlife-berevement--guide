import Tesseract from 'tesseract.js';
import mammoth from 'mammoth';

export interface OcrResult {
  text: string;
  confidence: number;
}

export interface ExtractedDocumentData {
  documentType: string;
  extractedFields: Record<string, string>;
  confidence: number;
}

export class OcrService {
  
  async processDocument(fileBuffer: Buffer, fileName: string, mimeType?: string): Promise<OcrResult> {
    const fileExtension = fileName.toLowerCase().split('.').pop();
    
    try {
      // Handle different document types
      if (this.isImageFile(fileName, mimeType)) {
        return await this.processImage(fileBuffer);
      } else if (fileExtension === 'pdf' || mimeType === 'application/pdf') {
        return await this.processPdf(fileBuffer);
      } else if (fileExtension === 'docx' || mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        return await this.processDocx(fileBuffer);
      } else if (fileExtension === 'doc' || mimeType === 'application/msword') {
        return await this.processDoc(fileBuffer);
      } else if (fileExtension === 'txt' || mimeType === 'text/plain') {
        return await this.processText(fileBuffer);
      } else if (fileExtension === 'rtf' || mimeType?.includes('rtf')) {
        return await this.processRtf(fileBuffer);
      } else {
        throw new Error(`Unsupported file type: ${fileExtension || mimeType}`);
      }
    } catch (error) {
      console.error('Document processing error:', error);
      throw new Error(`Failed to process document: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private isImageFile(fileName: string, mimeType?: string): boolean {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'tiff'];
    const fileExtension = fileName.toLowerCase().split('.').pop();
    return imageExtensions.includes(fileExtension || '') || (mimeType?.startsWith('image/') || false);
  }

  async processImage(imageBuffer: Buffer): Promise<OcrResult> {
    try {
      const { data } = await Tesseract.recognize(imageBuffer, 'eng', {
        logger: m => console.log('OCR Progress:', m),
      });
      
      return {
        text: data.text,
        confidence: data.confidence / 100, // Convert to 0-1 scale
      };
    } catch (error) {
      console.error('OCR processing error:', error);
      throw new Error('Failed to process image with OCR');
    }
  }

  private async processPdf(pdfBuffer: Buffer): Promise<OcrResult> {
    try {
      // Use dynamic import to avoid module initialization issues
      const pdfParseModule = await import('pdf-parse');
      const pdfParse = pdfParseModule.default || pdfParseModule;
      
      const data = await pdfParse(pdfBuffer);
      return {
        text: data.text,
        confidence: 0.95, // High confidence for PDF text extraction
      };
    } catch (error) {
      console.error('PDF processing error:', error);
      throw new Error('Failed to extract text from PDF');
    }
  }

  private async processDocx(docxBuffer: Buffer): Promise<OcrResult> {
    try {
      const result = await mammoth.extractRawText({ buffer: docxBuffer });
      return {
        text: result.value,
        confidence: 0.95, // High confidence for DOCX text extraction
      };
    } catch (error) {
      console.error('DOCX processing error:', error);
      throw new Error('Failed to extract text from DOCX');
    }
  }

  private async processDoc(docBuffer: Buffer): Promise<OcrResult> {
    // For .doc files, we'll try mammoth which has limited support
    try {
      const result = await mammoth.extractRawText({ buffer: docBuffer });
      return {
        text: result.value,
        confidence: 0.8, // Lower confidence as .doc support is limited
      };
    } catch (error) {
      console.error('DOC processing error:', error);
      throw new Error('Failed to extract text from DOC file. Please try converting to DOCX or PDF format.');
    }
  }

  private async processText(textBuffer: Buffer): Promise<OcrResult> {
    try {
      const text = textBuffer.toString('utf-8');
      return {
        text: text,
        confidence: 1.0, // Perfect confidence for plain text
      };
    } catch (error) {
      console.error('Text processing error:', error);
      throw new Error('Failed to read text file');
    }
  }

  private async processRtf(rtfBuffer: Buffer): Promise<OcrResult> {
    try {
      // Basic RTF processing - strip RTF codes and extract text
      const rtfContent = rtfBuffer.toString('utf-8');
      const text = this.stripRtfCodes(rtfContent);
      return {
        text: text,
        confidence: 0.85, // Good confidence for RTF processing
      };
    } catch (error) {
      console.error('RTF processing error:', error);
      throw new Error('Failed to extract text from RTF');
    }
  }

  private stripRtfCodes(rtfContent: string): string {
    // Remove RTF control codes and extract plain text
    let text = rtfContent
      // Remove RTF header
      .replace(/^\{\\rtf.*?\\deff\d+/g, '')
      // Remove font table
      .replace(/\{\\fonttbl.*?\}/g, '')
      // Remove color table
      .replace(/\{\\colortbl.*?\}/g, '')
      // Remove other RTF control words
      .replace(/\\[a-z]+\d*\s?/g, '')
      // Remove braces
      .replace(/[{}]/g, '')
      // Clean up whitespace
      .replace(/\s+/g, ' ')
      .trim();
    
    return text;
  }

  async extractStructuredData(text: string, documentType?: string): Promise<ExtractedDocumentData> {
    // Detect document type if not provided
    const detectedType = documentType || this.detectDocumentType(text);
    
    // Extract structured data based on document type
    const extractedFields = this.extractFieldsByDocumentType(text, detectedType);
    
    // Calculate overall confidence based on number of fields extracted
    const expectedFields = this.getExpectedFieldsForDocumentType(detectedType);
    const extractedCount = Object.keys(extractedFields).length;
    const confidence = Math.min(extractedCount / expectedFields.length, 1.0);
    
    return {
      documentType: detectedType,
      extractedFields,
      confidence,
    };
  }

  private detectDocumentType(text: string): string {
    const lowerText = text.toLowerCase();
    
    // Death certificate detection
    if (lowerText.includes('death') && (lowerText.includes('certificate') || lowerText.includes('registry'))) {
      return 'death_certificate';
    }
    
    // Will/Testament detection
    if (lowerText.includes('last will') || lowerText.includes('testament') || 
        (lowerText.includes('will') && lowerText.includes('executor'))) {
      return 'will';
    }
    
    // Insurance policy detection
    if (lowerText.includes('policy') && 
        (lowerText.includes('insurance') || lowerText.includes('beneficiary'))) {
      return 'insurance_policy';
    }
    
    // Bank statement detection
    if (lowerText.includes('statement') && 
        (lowerText.includes('bank') || lowerText.includes('account') || lowerText.includes('balance'))) {
      return 'bank_statement';
    }
    
    // Birth certificate detection
    if (lowerText.includes('birth') && lowerText.includes('certificate')) {
      return 'birth_certificate';
    }
    
    // Marriage certificate detection
    if (lowerText.includes('marriage') && lowerText.includes('certificate')) {
      return 'marriage_certificate';
    }
    
    // Property deed detection
    if (lowerText.includes('deed') || (lowerText.includes('property') && lowerText.includes('title'))) {
      return 'property_deed';
    }
    
    return 'unknown';
  }

  private extractFieldsByDocumentType(text: string, documentType: string): Record<string, string> {
    const extractedFields: Record<string, string> = {};
    
    switch (documentType) {
      case 'death_certificate':
        extractedFields.deceased_name = this.extractField(text, /(?:name|deceased).*?([A-Z][a-zA-Z\s]+)/i);
        extractedFields.date_of_death = this.extractField(text, /(?:date of death|died|deceased).*?(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}-\d{1,2}-\d{4})/i);
        extractedFields.place_of_death = this.extractField(text, /(?:place of death|died at).*?([A-Z][a-zA-Z\s,]+)/i);
        extractedFields.cause_of_death = this.extractField(text, /(?:cause of death|cause).*?([a-zA-Z\s]+)/i);
        extractedFields.certificate_number = this.extractField(text, /(?:certificate|cert|reg).*?(?:no|number|#).*?([A-Z0-9]+)/i);
        break;
        
      case 'will':
        extractedFields.testator_name = this.extractField(text, /(?:I,|being of sound mind).*?([A-Z][a-zA-Z\s]+)/i);
        extractedFields.executor_name = this.extractField(text, /(?:executor|personal representative).*?([A-Z][a-zA-Z\s]+)/i);
        extractedFields.date_signed = this.extractField(text, /(?:signed|dated|executed).*?(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}-\d{1,2}-\d{4})/i);
        extractedFields.witnesses = this.extractField(text, /(?:witness|witnesses).*?([A-Z][a-zA-Z\s,]+)/i);
        break;
        
      case 'insurance_policy':
        extractedFields.policy_number = this.extractField(text, /(?:policy|pol).*?(?:no|number|#).*?([A-Z0-9]+)/i);
        extractedFields.insured_name = this.extractField(text, /(?:insured|policyholder).*?([A-Z][a-zA-Z\s]+)/i);
        extractedFields.beneficiary = this.extractField(text, /(?:beneficiary|benefits to).*?([A-Z][a-zA-Z\s]+)/i);
        extractedFields.coverage_amount = this.extractField(text, /(?:coverage|benefit|amount).*?\$?([\d,]+)/i);
        extractedFields.effective_date = this.extractField(text, /(?:effective|start).*?(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}-\d{1,2}-\d{4})/i);
        break;
        
      case 'bank_statement':
        extractedFields.account_holder = this.extractField(text, /(?:account holder|name).*?([A-Z][a-zA-Z\s]+)/i);
        extractedFields.account_number = this.extractField(text, /(?:account|acct).*?(?:no|number|#).*?([0-9]+)/i);
        extractedFields.balance = this.extractField(text, /(?:balance|total).*?\$?([\d,]+\.?\d*)/i);
        extractedFields.statement_date = this.extractField(text, /(?:statement date|as of).*?(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}-\d{1,2}-\d{4})/i);
        extractedFields.bank_name = this.extractField(text, /([A-Z][a-zA-Z\s]+)(?:bank|credit union|financial)/i);
        break;
        
      default:
        // Generic field extraction for unknown document types
        extractedFields.names = this.extractField(text, /([A-Z][a-zA-Z]+\s+[A-Z][a-zA-Z]+)/g);
        extractedFields.dates = this.extractField(text, /(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}-\d{1,2}-\d{4})/g);
        extractedFields.amounts = this.extractField(text, /\$?([\d,]+\.?\d*)/g);
        break;
    }
    
    // Clean up extracted fields
    Object.keys(extractedFields).forEach(key => {
      if (!extractedFields[key] || extractedFields[key].trim() === '') {
        delete extractedFields[key];
      } else {
        extractedFields[key] = extractedFields[key].trim();
      }
    });
    
    return extractedFields;
  }

  private extractField(text: string, pattern: RegExp): string {
    const match = text.match(pattern);
    return match ? match[1]?.trim() || '' : '';
  }

  private getExpectedFieldsForDocumentType(documentType: string): string[] {
    switch (documentType) {
      case 'death_certificate':
        return ['deceased_name', 'date_of_death', 'place_of_death', 'certificate_number'];
      case 'will':
        return ['testator_name', 'executor_name', 'date_signed'];
      case 'insurance_policy':
        return ['policy_number', 'insured_name', 'beneficiary', 'coverage_amount'];
      case 'bank_statement':
        return ['account_holder', 'account_number', 'balance', 'statement_date'];
      default:
        return ['names', 'dates'];
    }
  }
}

export const ocrService = new OcrService();