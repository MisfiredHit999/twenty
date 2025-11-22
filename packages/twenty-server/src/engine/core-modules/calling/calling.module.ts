import { Module } from '@nestjs/common';
import { CallingController } from './controllers/calling.controller';
import { TwilioService } from './services/twilio.service';
import { AiTranscriptionService } from './services/ai-transcription.service';
import { EnvironmentModule } from 'src/engine/core-modules/environment/environment.module';

@Module({
    imports: [EnvironmentModule],
    controllers: [CallingController],
    providers: [TwilioService, AiTranscriptionService],
    exports: [TwilioService, AiTranscriptionService],
})
export class CallingModule { }
