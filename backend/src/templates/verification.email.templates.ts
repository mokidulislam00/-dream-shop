const APP_NAME = "Dream Shop";

const APP_COLOR = "#2563eb";

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

interface CodeEmailContent {
  subject: string;
  heading: string;
  intro: string;
}

const contentFor = (
  purpose: "verify_email" | "reset_password"
): CodeEmailContent =>
  purpose === "verify_email"
    ? {
        subject: `${APP_NAME}: your verification code`,
        heading: "Verify your email address",
        intro:
          "Use this code to confirm your email address and finish creating your account.",
      }
    : {
        subject: `${APP_NAME}: your password reset code`,
        heading: "Reset your password",
        intro:
          "Use this code to choose a new password for your account.",
      };

export const codeEmailSubject = (
  purpose: "verify_email" | "reset_password"
): string => contentFor(purpose).subject;

export const codeEmailText = (
  fullName: string,
  code: string,
  purpose: "verify_email" | "reset_password",
  expiresInMinutes: number
): string => {
  const content = contentFor(purpose);

  return `Hi ${fullName},

${content.intro}

Your code: ${code}

It expires in ${expiresInMinutes} minutes. If you did not request this, you can ignore this email.

${APP_NAME} Team`;
};

export const codeEmailTemplate = (
  fullName: string,
  code: string,
  purpose: "verify_email" | "reset_password",
  expiresInMinutes: number
): string => {
  const content = contentFor(purpose);
  const safeName = escapeHtml(fullName);

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${content.subject}</title>
      </head>

      <body style="margin: 0; padding: 0; background-color: #f4f7fb; font-family: Arial, Helvetica, sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="padding: 40px 15px;">
          <tr>
            <td align="center">
              <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background: #ffffff; border-radius: 12px; overflow: hidden;">
                <tr>
                  <td style="background: ${APP_COLOR}; padding: 24px; text-align: center; color: #ffffff; font-size: 22px; font-weight: bold;">
                    ${APP_NAME}
                  </td>
                </tr>

                <tr>
                  <td style="padding: 32px 28px; color: #1f2937;">
                    <h1 style="margin: 0 0 16px; font-size: 22px;">${content.heading}</h1>
                    <p style="margin: 0 0 12px; font-size: 15px; line-height: 1.6;">Hi ${safeName},</p>
                    <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6;">${content.intro}</p>

                    <div style="text-align: center; margin: 0 0 24px;">
                      <span style="display: inline-block; padding: 14px 24px; background: #f3f4f6; border-radius: 8px; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #111827;">${code}</span>
                    </div>

                    <p style="margin: 0 0 8px; font-size: 14px; line-height: 1.6; color: #4b5563;">
                      This code expires in ${expiresInMinutes} minutes.
                    </p>
                    <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #4b5563;">
                      If you did not request this, you can safely ignore this email. Never share this code with anyone.
                    </p>
                  </td>
                </tr>

                <tr>
                  <td style="padding: 18px 28px; background: #f9fafb; text-align: center; font-size: 12px; color: #6b7280;">
                    ${APP_NAME} Team
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
};
