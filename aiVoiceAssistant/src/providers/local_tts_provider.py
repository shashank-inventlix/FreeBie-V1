import wave
import io
from .base_provider import VoiceProvider

class LocalTTSProvider(VoiceProvider):
    async def generate_audio(self, text: str, language: str, speaker: str) -> bytes:
        """
        Generates a dummy silent/beep WAV file for local testing without quotas.
        """
        buffer = io.BytesIO()
        # Create a tiny dummy WAV file in memory
        # 1 channel, 16-bit, 8000Hz
        with wave.open(buffer, 'wb') as wav_file:
            wav_file.setnchannels(1)
            wav_file.setsampwidth(2)
            wav_file.setframerate(8000)
            
            # Write a small amount of silence or basic beep
            # Just writing 0s for silence (100 frames)
            data = b'\x00\x00' * 100
            wav_file.writeframesraw(data)
            
        return buffer.getvalue()
