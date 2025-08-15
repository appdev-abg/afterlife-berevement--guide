import { Resend } from 'resend';

// Check if API key exists
const apiKey = process.env.RESEND_API_KEY;
let resend: Resend | null = null;

if (apiKey) {
  resend = new Resend(apiKey);
}

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  if (!resend) {
    console.warn('Resend not configured - email would be sent to:', params.to);
    console.warn('Subject:', params.subject);
    console.warn('Content:', params.text || params.html);
    return false;
  }

  console.log('Attempting to send email from:', params.from, 'to:', params.to);

  try {
    const emailData: any = {
      to: [params.to],
      from: params.from,
      subject: params.subject,
    };

    // Add text or html content, but ensure at least one is provided
    if (params.html) {
      emailData.html = params.html;
    }
    if (params.text) {
      emailData.text = params.text;
    }
    
    // If neither text nor html is provided, use a default text
    if (!params.text && !params.html) {
      emailData.text = 'Family invitation email';
    }

    const { data, error } = await resend.emails.send(emailData);

    if (error) {
      console.error('Resend email error:', error);
      return false;
    }

    console.log('Email sent successfully to:', params.to, 'ID:', data?.id);
    return true;
  } catch (error) {
    console.error('Resend email error:', error);
    return false;
  }
}

export function createFamilyInviteEmail(
  inviteEmail: string, 
  inviterName: string, 
  inviteLink: string
): EmailParams {
  const subject = `Family Invite - ${inviterName} invited you to collaborate on Afterlife`;
  
  const text = `
Hello,

${inviterName} has invited you to join their family support network on Afterlife - a bereavement guidance platform.

You can accept this invitation by clicking the link below:
${inviteLink}

This invitation allows you to:
- View and collaborate on important tasks
- Access shared documents and information
- Support each other through this difficult time

If you did not expect this invitation, you can safely ignore this email.

Best regards,
The Afterlife Team
  `.trim();

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #9CAA8B;">Family Invitation</h2>
      
      <p>Hello,</p>
      
      <p><strong>${inviterName}</strong> has invited you to join their family support network on <strong>Afterlife</strong> - a bereavement guidance platform.</p>
      
      <div style="margin: 30px 0; text-align: center;">
        <a href="${inviteLink}" 
           style="background-color: #9CAA8B; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
          Accept Invitation
        </a>
      </div>
      
      <p>This invitation allows you to:</p>
      <ul>
        <li>View and collaborate on important tasks</li>
        <li>Access shared documents and information</li>
        <li>Support each other through this difficult time</li>
      </ul>
      
      <p style="margin-top: 30px; font-size: 14px; color: #666;">
        If you did not expect this invitation, you can safely ignore this email.
      </p>
      
      <p style="font-size: 14px; color: #666;">
        Best regards,<br>
        The Afterlife Team
      </p>
    </div>
  `;

  return {
    to: inviteEmail,
    from: 'Afterlife <noreply@afterlife-guide.com>', // Using verified custom domain
    subject,
    text,
    html
  };
}