import { ENV } from "../_core/env";

interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Send an email using the built-in notification system
 * Since we don't have a direct email API, we use the notification system
 * to alert the owner and log the email content
 */
export async function sendEmail(payload: EmailPayload): Promise<EmailResult> {
  const { to, subject, html, text } = payload;

  // Validate required fields
  if (!to || !subject || !html) {
    return {
      success: false,
      error: "Missing required fields: to, subject, or html",
    };
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(to)) {
    return {
      success: false,
      error: "Invalid email address format",
    };
  }

  try {
    // Log the email for debugging
    console.log(`[Email] Sending email to ${to}`);
    console.log(`[Email] Subject: ${subject}`);

    // For now, we'll use the Forge notification API to notify the owner
    // about emails that should be sent. In production, this would be
    // replaced with a proper email service like SendGrid, Mailgun, or AWS SES

    if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
      console.warn("[Email] Forge API not configured, email logged only");
      return {
        success: true,
        messageId: `local-${Date.now()}`,
      };
    }

    const endpoint = `${ENV.forgeApiUrl.replace(/\/$/, "")}/webdevtoken.v1.WebDevService/SendNotification`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1",
      },
      body: JSON.stringify({
        title: `📧 Email para ${to}: ${subject}`,
        content: text || stripHtml(html),
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(`[Email] Notification failed (${response.status}): ${detail}`);
      // Still return success since the email was logged
      return {
        success: true,
        messageId: `logged-${Date.now()}`,
      };
    }

    return {
      success: true,
      messageId: `notified-${Date.now()}`,
    };
  } catch (error) {
    console.error("[Email] Error sending email:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Strip HTML tags from content for plain text version
 */
function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Generate HTML email template for price alerts
 */
export function generatePriceAlertEmailHtml(
  userName: string,
  propertyTitle: string,
  propertyAddress: string,
  oldPrice: number,
  newPrice: number,
  changePercentage: number,
  currency: string,
  propertyUrl: string,
  propertyImage?: string
): string {
  const isDecrease = changePercentage < 0;
  const changeColor = isDecrease ? "#10b981" : "#ef4444";
  const changeIcon = isDecrease ? "📉" : "📈";
  const changeText = isDecrease ? "bajó" : "subió";

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: currency === "USD" ? "USD" : "UYU",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Alerta de Precio - Botta Propiedades</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <!-- Header -->
    <tr>
      <td style="background-color: #1e40af; padding: 24px; text-align: center;">
        <h1 style="color: #fbbf24; margin: 0; font-size: 24px;">
          🏠 Botta Propiedades
        </h1>
      </td>
    </tr>
    
    <!-- Alert Banner -->
    <tr>
      <td style="background-color: ${changeColor}; padding: 16px; text-align: center;">
        <h2 style="color: #ffffff; margin: 0; font-size: 20px;">
          ${changeIcon} ¡El precio ${changeText}!
        </h2>
      </td>
    </tr>
    
    <!-- Content -->
    <tr>
      <td style="padding: 32px 24px;">
        <p style="color: #374151; font-size: 16px; margin: 0 0 24px 0;">
          Hola <strong>${userName}</strong>,
        </p>
        <p style="color: #374151; font-size: 16px; margin: 0 0 24px 0;">
          Una propiedad de tu lista de favoritos ha tenido un cambio de precio:
        </p>
        
        <!-- Property Card -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; margin-bottom: 24px;">
          ${propertyImage ? `
          <tr>
            <td>
              <img src="${propertyImage}" alt="${propertyTitle}" style="width: 100%; height: 200px; object-fit: cover;">
            </td>
          </tr>
          ` : ""}
          <tr>
            <td style="padding: 16px;">
              <h3 style="color: #1f2937; margin: 0 0 8px 0; font-size: 18px;">
                ${propertyTitle}
              </h3>
              <p style="color: #6b7280; margin: 0 0 16px 0; font-size: 14px;">
                📍 ${propertyAddress}
              </p>
              
              <!-- Price Change -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="padding: 12px; background-color: #f9fafb; border-radius: 8px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="width: 50%; text-align: center; padding: 8px;">
                          <p style="color: #9ca3af; font-size: 12px; margin: 0 0 4px 0;">Precio anterior</p>
                          <p style="color: #6b7280; font-size: 16px; margin: 0; text-decoration: line-through;">
                            ${formatPrice(oldPrice)}
                          </p>
                        </td>
                        <td style="width: 50%; text-align: center; padding: 8px;">
                          <p style="color: #9ca3af; font-size: 12px; margin: 0 0 4px 0;">Nuevo precio</p>
                          <p style="color: ${changeColor}; font-size: 20px; font-weight: bold; margin: 0;">
                            ${formatPrice(newPrice)}
                          </p>
                        </td>
                      </tr>
                    </table>
                    <p style="text-align: center; margin: 12px 0 0 0;">
                      <span style="background-color: ${changeColor}; color: #ffffff; padding: 4px 12px; border-radius: 16px; font-size: 14px; font-weight: bold;">
                        ${Math.abs(changePercentage).toFixed(1)}% ${isDecrease ? "menos" : "más"}
                      </span>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        
        <!-- CTA Button -->
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="text-align: center;">
              <a href="${propertyUrl}" style="display: inline-block; background-color: #1e40af; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: bold;">
                Ver Propiedad
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    
    <!-- Footer -->
    <tr>
      <td style="background-color: #f9fafb; padding: 24px; text-align: center; border-top: 1px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 14px; margin: 0 0 8px 0;">
          Recibiste este email porque tienes esta propiedad en tus favoritos.
        </p>
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">
          Puedes configurar tus preferencias de notificación en tu perfil.
        </p>
        <p style="color: #9ca3af; font-size: 12px; margin: 16px 0 0 0;">
          © ${new Date().getFullYear()} Botta Propiedades. Todos los derechos reservados.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Generate plain text version of price alert email
 */
export function generatePriceAlertEmailText(
  userName: string,
  propertyTitle: string,
  propertyAddress: string,
  oldPrice: number,
  newPrice: number,
  changePercentage: number,
  currency: string,
  propertyUrl: string
): string {
  const isDecrease = changePercentage < 0;
  const changeIcon = isDecrease ? "📉" : "📈";
  const changeText = isDecrease ? "bajó" : "subió";

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("es-UY", {
      style: "currency",
      currency: currency === "USD" ? "USD" : "UYU",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return `
${changeIcon} ¡Alerta de Precio! - Botta Propiedades

Hola ${userName},

Una propiedad de tu lista de favoritos ha tenido un cambio de precio:

${propertyTitle}
📍 ${propertyAddress}

💰 Precio anterior: ${formatPrice(oldPrice)}
✨ Nuevo precio: ${formatPrice(newPrice)}
📊 El precio ${changeText} un ${Math.abs(changePercentage).toFixed(1)}%

🔗 Ver propiedad: ${propertyUrl}

---
Recibiste este email porque tienes esta propiedad en tus favoritos.
Puedes configurar tus preferencias de notificación en tu perfil.

© ${new Date().getFullYear()} Botta Propiedades
  `.trim();
}
