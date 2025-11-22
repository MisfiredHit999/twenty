import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { EnvironmentService } from 'src/engine/core-modules/environment/environment.service';

@Injectable()
export class AiTranscriptionService {
    private readonly logger = new Logger(AiTranscriptionService.name);
    private openaiClient: OpenAI | null = null;

    constructor(private readonly environmentService: EnvironmentService) {
        const apiKey = this.environmentService.get('OPENAI_API_KEY');

        if (apiKey) {
            this.openaiClient = new OpenAI({ apiKey });
            this.logger.log('OpenAI client initialized for transcription');
        } else {
            this.logger.warn('OpenAI API key not configured');
        }
    }

    async transcribeRecording(recordingUrl: string): Promise<string> {
        if (!this.openaiClient) {
            this.logger.warn('OpenAI not configured, returning mock transcription');
            return 'Mock transcription: Call about pricing and demo request.';
        }

        try {
            // In production, you would download the audio file and transcribe
            // For now, return a mock transcription as Whisper requires actual audio files
            this.logger.log(`Would transcribe recording from: ${recordingUrl}`);
            return 'Transcribed call content would appear here.';
        } catch (error) {
            this.logger.error(`Transcription failed: ${error.message}`);
            throw error;
        }
    }

    async summarizeTranscript(transcript: string): Promise<{ summary: string; sentiment: string }> {
        if (!this.openaiClient) {
            return {
                summary: 'Mock summary: Customer interested in Enterprise plan.',
                sentiment: 'POSITIVE',
            };
        }

        try {
            const completion = await this.openaiClient.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a helpful CRM assistant. Summarize the following call transcript. Extract key points, sentiment, and next steps. Keep it concise.',
                    },
                    { role: 'user', content: transcript },
                ],
            });

            const summary = completion.choices[0].message.content || 'No summary generated';
            const sentiment = this.extractSentiment(summary);

            return { summary, sentiment };
        } catch (error) {
            this.logger.error(`Summarization failed: ${error.message}`);
            throw error;
        }
    }

    private extractSentiment(text: string): string {
        const lowerText = text.toLowerCase();
        if (lowerText.includes('positive') || lowerText.includes('interested') || lowerText.includes('great')) {
            return 'POSITIVE';
        } else if (lowerText.includes('negative') || lowerText.includes('concerned') || lowerText.includes('issue')) {
            return 'NEGATIVE';
        }
        return 'NEUTRAL';
    }
}
