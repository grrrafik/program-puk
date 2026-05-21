import "server-only";

type SendEmailParams = {
  html?: string;
  subject: string;
  text: string;
  to: string[];
};

type ResendResponse = {
  error?: {
    message?: string;
  };
  id?: string;
};

export async function sendEmail({ html, subject, text, to }: SendEmailParams) {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const fromEmail = process.env.BOOKING_FROM_EMAIL?.trim() ?? "";
  const fromName = process.env.BOOKING_FROM_NAME?.trim() || "Divadlo PUK";

  if (apiKey === "" || fromEmail === "") {
    throw new Error("Missing email configuration.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: `${fromName} <${fromEmail}>`,
      ...(html ? { html } : {}),
      subject,
      text,
      to,
    }),
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as ResendResponse | null;
    const errorMessage =
      payload?.error?.message ?? `Email request failed with status ${response.status}.`;

    throw new Error(errorMessage);
  }
}
