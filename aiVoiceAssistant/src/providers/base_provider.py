from abc import ABC, abstractmethod

class VoiceProvider(ABC):
    @abstractmethod
    async def generate_audio(self, text: str, language: str, speaker: str) -> bytes:
        """
        Generates audio for the given text.
        Returns the raw audio bytes.
        """
        pass
