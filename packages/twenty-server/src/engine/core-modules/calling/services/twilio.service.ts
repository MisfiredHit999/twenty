import { Injectable, Logger } from '@nestjs/common';
import { Twilio } from 'twilio';
import { EnvironmentService } from 'src/engine/core-modules/environment/environment.service';

@Injectable()
export class TwilioService {
    private readonly logger = new Logger(TwilioService.name);
    private twilioClient: Twilio;

    constructor(private readonly environmentService: EnvironmentService) {
        const accountSid = this.environmentService.get('TWILIO_ACCOUNT_SID');
        const authToken = this.environmentService.get('TWILIO_AUTH_TOKEN');

        if (accountSid && authToken) {
            this.twilioClient = new Twilio(accountSid, authToken);
            this.logger.log('Twilio client initialized successfully');
        } else {
            this.logger.warn('Twilio credentials not configured');
        }
    }

    async initiateCall(to: string, from?: string): Promise<any> {
        if (!this.twilioClient) {
            throw new Error('Twilio is not configured');
        }

        const fromNumber = from || this.environmentService.get('TWILIO_PHONE_NUMBER');

        if (!fromNumber) {
            throw new Error('No Twilio phone number configured');
        }

        const baseUrl = this.environmentService.get('SERVER_URL') || 'http://localhost:3000';

        try {
            const call = await this.twilioClient.calls.create({
                to,
                from: fromNumber,
                url: `${baseUrl}/calling/twiml`,
                statusCallback: `${baseUrl}/calling/webhook`,
                statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
                statusCallbackMethod: 'POST',
                record: true,
            });

            this.logger.log(`Call initiated: ${call.sid}`);
            return call;
        } catch (error) {
            this.logger.error(`Failed to initiate call: ${error.message}`);
            throw error;
        }
    }

    getTwiMLForRecording(): string {
        return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Record maxLength="120" action="/calling/recording-complete" />
</Response>`;
    }
}
