export interface ProviderSendResult {
  ok: boolean;
  provider: string;
  messageId?: string;
  error?: string;
}

export interface DeadlineReminderPayload {
  phoneE164: string;
  itemTitle: string;
  itemKind: string;
  dueDate: string;
  offsetDays: number;
  officialUrl: string;
}

/**
 * Provider-agnostic WhatsApp notification interface.
 * Swap between Mock (local dev), WhatsApp Business Cloud API, or Twilio
 * via `NOTIFICATION_PROVIDER=mock|whatsapp_cloud|twilio`.
 *
 * IMPORTANT: Only transactional OTPs and user-requested deadline reminders
 * are permitted — never promotional messages.
 */
export interface NotificationProvider {
  readonly name: string;
  sendOTP(phoneE164: string, code: string): Promise<ProviderSendResult>;
  sendDeadlineReminder(
    payload: DeadlineReminderPayload,
  ): Promise<ProviderSendResult>;
}

export class MockNotificationProvider implements NotificationProvider {
  readonly name = "mock";

  async sendOTP(phoneE164: string, code: string): Promise<ProviderSendResult> {
    console.info(
      `[MockWhatsApp] OTP to ${phoneE164}: Your CareerPath India verification code is ${code} (valid 10 min).`,
    );
    return {
      ok: true,
      provider: this.name,
      messageId: `mock_otp_${Date.now()}`,
    };
  }

  async sendDeadlineReminder(
    payload: DeadlineReminderPayload,
  ): Promise<ProviderSendResult> {
    console.info(
      `[MockWhatsApp] Reminder (${payload.offsetDays}d before ${payload.dueDate}) to ${payload.phoneE164}: ${payload.itemTitle} — Verify at ${payload.officialUrl}. Reply STOP to unsubscribe.`,
    );
    return {
      ok: true,
      provider: this.name,
      messageId: `mock_rem_${Date.now()}`,
    };
  }
}

export class WhatsAppCloudNotificationProvider implements NotificationProvider {
  readonly name = "whatsapp_cloud";

  private getCredentials() {
    const token = process.env.WHATSAPP_CLOUD_ACCESS_TOKEN?.trim();
    const phoneNumberId = process.env.WHATSAPP_CLOUD_PHONE_NUMBER_ID?.trim();
    const otpTemplate =
      process.env.WHATSAPP_OTP_TEMPLATE_NAME?.trim() || "careerpath_otp";
    const reminderTemplate =
      process.env.WHATSAPP_REMINDER_TEMPLATE_NAME?.trim() ||
      "careerpath_deadline_alert";
    return { token, phoneNumberId, otpTemplate, reminderTemplate };
  }

  private async sendTemplateMessage(
    toPhoneE164: string,
    templateName: string,
    bodyParams: string[],
  ): Promise<ProviderSendResult> {
    const { token, phoneNumberId } = this.getCredentials();
    if (!token || !phoneNumberId) {
      return {
        ok: false,
        provider: this.name,
        error:
          "Missing WHATSAPP_CLOUD_ACCESS_TOKEN or WHATSAPP_CLOUD_PHONE_NUMBER_ID",
      };
    }

    const res = await fetch(
      `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: toPhoneE164.replace(/^\+/, ""),
          type: "template",
          template: {
            name: templateName,
            language: { code: "en" },
            components: [
              {
                type: "body",
                parameters: bodyParams.map((text) => ({ type: "text", text })),
              },
            ],
          },
        }),
      },
    );

    const json = (await res.json().catch(() => null)) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    } | null;

    if (!res.ok) {
      return {
        ok: false,
        provider: this.name,
        error: json?.error?.message || `HTTP ${res.status}`,
      };
    }

    return {
      ok: true,
      provider: this.name,
      messageId: json?.messages?.[0]?.id,
    };
  }

  async sendOTP(phoneE164: string, code: string): Promise<ProviderSendResult> {
    const { otpTemplate } = this.getCredentials();
    return this.sendTemplateMessage(phoneE164, otpTemplate, [code]);
  }

  async sendDeadlineReminder(
    payload: DeadlineReminderPayload,
  ): Promise<ProviderSendResult> {
    const { reminderTemplate } = this.getCredentials();
    return this.sendTemplateMessage(payload.phoneE164, reminderTemplate, [
      payload.itemTitle,
      payload.dueDate,
      `${payload.offsetDays} day(s)`,
      payload.officialUrl,
    ]);
  }
}

export class TwilioNotificationProvider implements NotificationProvider {
  readonly name = "twilio";

  private async sendTwilioWhatsApp(
    toPhoneE164: string,
    body: string,
  ): Promise<ProviderSendResult> {
    const sid = process.env.TWILIO_ACCOUNT_SID?.trim();
    const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
    const from = process.env.TWILIO_WHATSAPP_FROM?.trim();

    if (!sid || !authToken || !from) {
      return {
        ok: false,
        provider: this.name,
        error:
          "Missing TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, or TWILIO_WHATSAPP_FROM",
      };
    }

    const credentials = Buffer.from(`${sid}:${authToken}`).toString("base64");
    const form = new URLSearchParams({
      From: from.startsWith("whatsapp:") ? from : `whatsapp:${from}`,
      To: `whatsapp:${toPhoneE164}`,
      Body: body,
    });

    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      },
    );

    const json = (await res.json().catch(() => null)) as {
      sid?: string;
      message?: string;
    } | null;

    if (!res.ok) {
      return {
        ok: false,
        provider: this.name,
        error: json?.message || `HTTP ${res.status}`,
      };
    }

    return { ok: true, provider: this.name, messageId: json?.sid };
  }

  async sendOTP(phoneE164: string, code: string): Promise<ProviderSendResult> {
    return this.sendTwilioWhatsApp(
      phoneE164,
      `CareerPath India verification code: ${code}. Valid for 10 minutes. Reply STOP to opt out.`,
    );
  }

  async sendDeadlineReminder(
    payload: DeadlineReminderPayload,
  ): Promise<ProviderSendResult> {
    return this.sendTwilioWhatsApp(
      payload.phoneE164,
      `Reminder (${payload.offsetDays}d left): ${payload.itemTitle} on ${payload.dueDate}. Official portal: ${payload.officialUrl}. Reply STOP to unsubscribe.`,
    );
  }
}

export function getNotificationProvider(): NotificationProvider {
  const mode = (process.env.NOTIFICATION_PROVIDER || "mock")
    .trim()
    .toLowerCase();
  if (mode === "whatsapp_cloud") {
    return new WhatsAppCloudNotificationProvider();
  }
  if (mode === "twilio") {
    return new TwilioNotificationProvider();
  }
  return new MockNotificationProvider();
}
