import { Controller, Post, Body, Get, Logger } from '@nestjs/common';
import { TwilioService } from './services/twilio.service';
import { AiTranscriptionService } from './services/ai-transcription.service';

@Controller('calling')
export class CallingController {
    private readonly logger = new Logger(CallingController.name);

    constructor(
        private readonly twilioService: TwilioService,
        private readonly aiService: AiTranscriptionService,
    ) { }

    @Post('initiate')
    async initiateCall(@Body() body: { to: string; from?: string }) {
        this.logger.log(`Initiating call to: ${body.to}`);
        const call = await this.twilioService.initiateCall(body.to, body.from);
        return { callSid: call.sid, status: call.status };
    }

    @Post('twiml')
    getTwiML() {
        return this.twilioService.getTwiMLForRecording();
    }

    @Post('webhook')
    async handleWebhook(@Body() body: any) {
        this.logger.log(`Received Twilio webhook: ${JSON.stringify(body)}`);

        const { CallSid, CallStatus, RecordingUrl } = body;

        if (CallStatus === 'completed' && RecordingUrl) {
            // Trigger AI processing
            setTimeout(async () => {
                try {
                    const transcript = await this.aiService.transcribeRecording(RecordingUrl);
                    const { summary, sentiment } = await this.aiService.summarizeTranscript(transcript);

                    this.logger.log(`AI processing complete for call ${CallSid}`);
                    this.logger.log(`Summary: ${summary}`);
                    this.logger.log(`Sentiment: ${sentiment}`);
                } catch (error) {
                    this.logger.error(`AI processing failed: ${error.message}`);
                }
            }, 1000);
        }

        return { received: true };
    }
}
