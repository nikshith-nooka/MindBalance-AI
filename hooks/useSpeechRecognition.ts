import { useState, useEffect, useRef } from 'react';

// TypeScript definitions for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

// Voice typing only runs with on-device recognition (Chrome's processLocally), so speech never leaves the
// device. Browsers without it don't show the microphone button.
const LOCAL = { langs: ['en-US'], processLocally: true };

const useSpeechRecognition = () => {
  const [localStatus, setLocalStatus] = useState<string>('unavailable');
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }
    
    const recognition = new SpeechRecognition();
    if (!('processLocally' in recognition) || typeof SpeechRecognition.available !== 'function') return;
    recognition.processLocally = true;
    SpeechRecognition.available(LOCAL).then(setLocalStatus).catch(() => setLocalStatus('unavailable'));
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
       if (finalTranscript) {
           setTranscript(prev => prev + finalTranscript + ' ');
       }
    };
    
    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      if(isListening) setIsListening(false);
    };
    
    recognition.onend = () => {
      if(isListening) setIsListening(false);
    };
    
    recognitionRef.current = recognition;

    return () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    };
  }, [isListening]);

  const startListening = async () => {
    if (recognitionRef.current && !isListening) {
      if (localStatus === 'downloadable') {
        // One-time download of the browser's own English speech model; after that it works offline.
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!(await SpeechRecognition.install(LOCAL).catch(() => false))) return;
        setLocalStatus('available');
      }
      // Don't clear transcript, allow appending
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };
  
  const toggleListening = () => {
      if (isListening) {
          stopListening();
      } else {
          startListening();
      }
  }

  return { isListening, transcript, setTranscript, toggleListening, hasRecognitionSupport: !!recognitionRef.current && (localStatus === 'available' || localStatus === 'downloadable') };
};

export default useSpeechRecognition;
