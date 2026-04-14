import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { TransliterateInput } from '@/components/ui/transliterate-input';
import { TransliterateTextarea } from '@/components/ui/transliterate-textarea';
import {
  Keyboard,
  Mic,
  PenTool,
  Check,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Square,
  Trash2,
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { heritageService, type FilterSearchResult } from '@/api/heritageService';
import { documentMasterService, type UniqueDocumentInfo, type CreateDocumentDetailParams } from '@/api/documentMasterService';
import { getCacheKey, getFromCache, setToCache } from '@/utils/filterCache';
import { useToast } from '@/hooks/use-toast';
import { PermissionGate } from '@/components/common/PermissionGate';
import { FEATURES } from '@/config/permissionConfig';

// Helper function to deduplicate filter options by name
const deduplicateByName = <T extends { name: string }>(items: T[]): T[] => {
  const seen = new Set<string>();
  return items.filter(item => {
    if (!item.name) return false;
    const normalizedName = item.name.trim().replace(/\s+/g, ' ').normalize('NFC').toLowerCase();
    if (!normalizedName || seen.has(normalizedName)) return false;
    seen.add(normalizedName);
    return true;
  });
};

// Step configuration
const STEPS = [
  {
    number: 1,
    title: 'Create Entry',
    subtitle: 'Enter your Bahi entry using your preferred input method'
  },
  {
    number: 2,
    title: 'Select Filter',
    subtitle: 'Choose location and caste information'
  },
  {
    number: 3,
    title: 'Choose Book',
    subtitle: 'Select the Bahi book for this entry'
  }
];

// Input method options
type InputMethod = 'keyboard' | 'voice' | 'handwriting';

const AddNewBahi: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();

  // Stepper state
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: Create Entry state
  const [inputMethod, setInputMethod] = useState<InputMethod>('keyboard');
  const [entryText, setEntryText] = useState('');

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [voiceDescription, setVoiceDescription] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [hasRecording, setHasRecording] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);

  // Canvas/Handwriting state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [handwritingText, setHandwritingText] = useState(''); // Recognized/entered text from handwriting
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [handwritingLanguage, setHandwritingLanguage] = useState<'hi' | 'en'>('hi'); // Hindi or English

  // Stroke data for handwriting recognition
  const strokesRef = useRef<Array<{ x: number[]; y: number[]; t: number[] }>>([]);
  const currentStrokeRef = useRef<{ x: number[]; y: number[]; t: number[] }>({ x: [], y: [], t: [] });
  const recognitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Audio recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechRecognitionRef = useRef<any>(null);

  // Step 2: Filter state
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');
  const [selectedCaste, setSelectedCaste] = useState('');
  const [selectedGotra, setSelectedGotra] = useState('');

  // Filter options
  const [districtOptions, setDistrictOptions] = useState<FilterSearchResult[]>([]);
  const [villageOptions, setVillageOptions] = useState<FilterSearchResult[]>([]);
  const [casteOptions, setCasteOptions] = useState<FilterSearchResult[]>([]);
  const [gotraOptions, setGotraOptions] = useState<FilterSearchResult[]>([]);

  // Dropdown visibility
  const [showDistrictDropdown, setShowDistrictDropdown] = useState(false);
  const [showVillageDropdown, setShowVillageDropdown] = useState(false);
  const [showCasteDropdown, setShowCasteDropdown] = useState(false);
  const [showGotraDropdown, setShowGotraDropdown] = useState(false);

  // Loading states
  const [isLoadingDistricts, setIsLoadingDistricts] = useState(false);
  const [isLoadingCastes, setIsLoadingCastes] = useState(false);
  const [isLoadingGotras, setIsLoadingGotras] = useState(false);
  const [isLoadingBooks, setIsLoadingBooks] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Refs for click outside
  const districtRef = useRef<HTMLDivElement>(null);
  const villageRef = useRef<HTMLDivElement>(null);
  const casteRef = useRef<HTMLDivElement>(null);
  const gotraRef = useRef<HTMLDivElement>(null);

  // Step 3: Book selection state
  const [books, setBooks] = useState<UniqueDocumentInfo[]>([]);
  const [selectedBook, setSelectedBook] = useState<UniqueDocumentInfo | null>(null);

  // Fetch filter data on mount
  useEffect(() => {
    const fetchFilters = async () => {
      const cacheKey = getCacheKey('districts', 'addnewbahi');
      let districts = getFromCache<FilterSearchResult[]>(cacheKey);

      if (!districts) {
        setIsLoadingDistricts(true);
        try {
          const res: any = await heritageService.searchDistricts({});
          if (res.success && res.results) {
            districts = res.results;
            setToCache(cacheKey, districts);
          }
        } catch (e) {
          console.error('Failed to fetch districts:', e);
        }
        setIsLoadingDistricts(false);
      }
      setDistrictOptions(deduplicateByName(districts || []));

      // Fetch villages
      const villageKey = getCacheKey('villages', 'addnewbahi');
      let villages = getFromCache<FilterSearchResult[]>(villageKey);
      if (!villages) {
        try {
          const res: any = await heritageService.searchVillages({});
          if (res.success && res.results) {
            villages = res.results;
            setToCache(villageKey, villages);
          }
        } catch (e) {
          console.error('Failed to fetch villages:', e);
        }
      }
      setVillageOptions(deduplicateByName(villages || []));

      // Fetch castes
      const casteKey = getCacheKey('castes', 'addnewbahi');
      let castes = getFromCache<FilterSearchResult[]>(casteKey);
      if (!castes) {
        setIsLoadingCastes(true);
        try {
          const res: any = await heritageService.searchCastes({});
          console.log('Castes API response:', res);
          if (res.success && res.results) {
            castes = res.results;
            setToCache(casteKey, castes);
          }
        } catch (e) {
          console.error('Failed to fetch castes:', e);
        }
        setIsLoadingCastes(false);
      }
      setCasteOptions(deduplicateByName(castes || []));
      console.log('Caste options set:', castes?.length || 0);

      // Fetch gotras
      const gotraKey = getCacheKey('gotras', 'addnewbahi');
      let gotras = getFromCache<FilterSearchResult[]>(gotraKey);
      if (!gotras) {
        setIsLoadingGotras(true);
        try {
          const res: any = await heritageService.searchGotras({});
          console.log('Gotras API response:', res);
          if (res.success && res.results) {
            gotras = res.results;
            setToCache(gotraKey, gotras);
          }
        } catch (e) {
          console.error('Failed to fetch gotras:', e);
        }
        setIsLoadingGotras(false);
      }
      setGotraOptions(deduplicateByName(gotras || []));
      console.log('Gotra options set:', gotras?.length || 0);
    };

    fetchFilters();
  }, []);

  // Fetch books when entering step 3
  useEffect(() => {
    if (currentStep === 3) {
      fetchBooks();
    }
  }, [currentStep, selectedDistrict, selectedVillage, selectedCaste, selectedGotra]);

  const fetchBooks = async () => {
    setIsLoadingBooks(true);
    try {
      const response = await documentMasterService.searchBooksWithFilter({
        district: selectedDistrict || undefined,
        village: selectedVillage || undefined,
        caste: selectedCaste || undefined,
        gotra: selectedGotra || undefined,
      });

      if (response.success && response.data?.uniqueDocumentNames) {
        setBooks(response.data.uniqueDocumentNames);
      }
    } catch (error) {
      console.error('Failed to fetch books:', error);
    } finally {
      setIsLoadingBooks(false);
    }
  };

  // Click outside handler for dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (districtRef.current && !districtRef.current.contains(event.target as Node)) {
        setShowDistrictDropdown(false);
      }
      if (villageRef.current && !villageRef.current.contains(event.target as Node)) {
        setShowVillageDropdown(false);
      }
      if (casteRef.current && !casteRef.current.contains(event.target as Node)) {
        setShowCasteDropdown(false);
      }
      if (gotraRef.current && !gotraRef.current.contains(event.target as Node)) {
        setShowGotraDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Canvas setup for handwriting
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, [inputMethod]);

  // Handwriting recognition using Google Input Tools API
  const recognizeHandwriting = useCallback(async (manualTrigger = false) => {
    if (strokesRef.current.length === 0) return;

    setIsRecognizing(true);

    try {
      // Format strokes for Google Handwriting API
      const strokes = strokesRef.current.map(stroke => [stroke.x, stroke.y, stroke.t]);

      // Calculate canvas dimensions
      const canvas = canvasRef.current;
      const width = canvas?.width || 800;
      const height = canvas?.height || 300;

      // Language code for API
      const langCode = handwritingLanguage === 'hi' ? 'hi-t-i0-handwrit' : 'en-t-i0-handwrit';

      // Google Handwriting Input API request
      const requestBody = {
        options: "enable_pre_space",
        requests: [{
          writing_guide: {
            writing_area_width: width,
            writing_area_height: height
          },
          ink: strokes,
          language: handwritingLanguage
        }]
      };

      const response = await fetch(
        `https://inputtools.google.com/request?itc=${langCode}&app=translate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody)
        }
      );

      const data = await response.json();

      // Parse response - Google returns candidates in nested array
      if (data && data[0] === 'SUCCESS' && data[1] && data[1][0] && data[1][0][1]) {
        const candidates = data[1][0][1];
        if (candidates.length > 0) {
          // Append recognized text (first candidate is usually best match)
          const recognizedText = candidates[0];
          setHandwritingText(prev => prev + recognizedText);

          if (manualTrigger) {
            toast({
              title: 'Text Recognized',
              description: `Added: "${recognizedText}"`,
              variant: 'success',
            });
          }
        }
      } else if (manualTrigger) {
        toast({
          title: 'Recognition Failed',
          description: 'Could not recognize the handwriting. Try writing more clearly.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Handwriting recognition error:', error);
      if (manualTrigger) {
        toast({
          title: 'Recognition Error',
          description: 'Failed to recognize handwriting. Please try again.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsRecognizing(false);
    }
  }, [handwritingLanguage, toast]);

  // Manual recognize button handler
  const handleManualRecognize = () => {
    if (strokesRef.current.length > 0) {
      recognizeHandwriting(true);
      strokesRef.current = [];
    } else {
      toast({
        title: 'No Handwriting',
        description: 'Please write something on the canvas first.',
        variant: 'destructive',
      });
    }
  };

  // Drawing handlers with stroke capture
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear any pending recognition
    if (recognitionTimeoutRef.current) {
      clearTimeout(recognitionTimeoutRef.current);
    }

    setIsDrawing(true);
    setHasDrawing(true);

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let x, y;

    if ('touches' in e) {
      x = (e.touches[0].clientX - rect.left) * scaleX;
      y = (e.touches[0].clientY - rect.top) * scaleY;
    } else {
      x = (e.clientX - rect.left) * scaleX;
      y = (e.clientY - rect.top) * scaleY;
    }

    // Start new stroke
    currentStrokeRef.current = {
      x: [Math.round(x)],
      y: [Math.round(y)],
      t: [Date.now()]
    };

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    let x, y;

    if ('touches' in e) {
      e.preventDefault();
      x = (e.touches[0].clientX - rect.left) * scaleX;
      y = (e.touches[0].clientY - rect.top) * scaleY;
    } else {
      x = (e.clientX - rect.left) * scaleX;
      y = (e.clientY - rect.top) * scaleY;
    }

    // Add point to current stroke
    currentStrokeRef.current.x.push(Math.round(x));
    currentStrokeRef.current.y.push(Math.round(y));
    currentStrokeRef.current.t.push(Date.now());

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;

    setIsDrawing(false);

    // Save current stroke if it has points
    if (currentStrokeRef.current.x.length > 0) {
      strokesRef.current.push({ ...currentStrokeRef.current });
      currentStrokeRef.current = { x: [], y: [], t: [] };
    }

    // Trigger recognition after a short delay (to allow for multiple strokes)
    if (recognitionTimeoutRef.current) {
      clearTimeout(recognitionTimeoutRef.current);
    }
    recognitionTimeoutRef.current = setTimeout(() => {
      recognizeHandwriting();
      // Clear strokes after recognition for next input
      strokesRef.current = [];
    }, 1000); // Wait 1 second after last stroke
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawing(false);

    // Clear stroke data
    strokesRef.current = [];
    currentStrokeRef.current = { x: [], y: [], t: [] };

    // Clear any pending recognition
    if (recognitionTimeoutRef.current) {
      clearTimeout(recognitionTimeoutRef.current);
    }
  };

  // Cleanup recognition timeout on unmount
  useEffect(() => {
    return () => {
      if (recognitionTimeoutRef.current) {
        clearTimeout(recognitionTimeoutRef.current);
      }
    };
  }, []);

  // Voice recording handlers
  const startRecording = async () => {
    setRecordingError(null);
    setTranscribedText('');

    // Check if browser supports getUserMedia
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecordingError('Your browser does not support audio recording');
      toast({
        title: 'Recording Not Supported',
        description: 'Your browser does not support audio recording. Please use a modern browser.',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Request microphone permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Check for supported MIME types
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm')) {
        mimeType = 'audio/webm';
      } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
        mimeType = 'audio/mp4';
      } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
        mimeType = 'audio/ogg';
      }

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      // Clear previous recording
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
      }

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        // Create audio blob and URL
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        setHasRecording(true);

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.onerror = (event) => {
        console.error('MediaRecorder error:', event);
        setRecordingError('Recording failed. Please try again.');
        setIsRecording(false);
        if (recordingIntervalRef.current) {
          clearInterval(recordingIntervalRef.current);
        }
      };

      // Start recording with timeslice for better chunk handling
      mediaRecorder.start(1000);
      setIsRecording(true);
      setRecordingTime(0);

      // Start timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      // Start Speech Recognition for Hindi transcription
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.lang = 'hi-IN'; // Hindi language
        recognition.continuous = true;
        recognition.interimResults = true;

        let finalTranscript = '';

        recognition.onstart = () => {
          setIsTranscribing(true);
        };

        recognition.onresult = (event: any) => {
          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            } else {
              interimTranscript += transcript;
            }
          }
          setTranscribedText(finalTranscript + interimTranscript);
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          if (event.error !== 'no-speech' && event.error !== 'aborted') {
            toast({
              title: 'Transcription Issue',
              description: 'Speech recognition encountered an issue. Recording continues.',
              variant: 'default',
            });
          }
        };

        recognition.onend = () => {
          setIsTranscribing(false);
          // If still recording, restart recognition
          if (isRecording && speechRecognitionRef.current) {
            try {
              recognition.start();
            } catch (e) {
              // Recognition already started or ended
            }
          }
        };

        speechRecognitionRef.current = recognition;
        recognition.start();
      } else {
        toast({
          title: 'Transcription Not Available',
          description: 'Speech-to-text is not supported in this browser. Recording will continue without transcription.',
          variant: 'default',
        });
      }

      toast({
        title: 'Recording Started',
        description: 'Speak clearly in Hindi - your voice will be transcribed',
      });

    } catch (error: any) {
      console.error('Failed to start recording:', error);

      let errorMessage = 'Failed to access microphone';
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMessage = 'Microphone access denied. Please allow microphone access in your browser settings.';
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMessage = 'No microphone found. Please connect a microphone and try again.';
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMessage = 'Microphone is being used by another application.';
      }

      setRecordingError(errorMessage);
      toast({
        title: 'Recording Failed',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
        recordingIntervalRef.current = null;
      }

      // Stop speech recognition
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch (e) {
          // Recognition already stopped
        }
        speechRecognitionRef.current = null;
        setIsTranscribing(false);
      }

      toast({
        title: 'Recording Stopped',
        description: 'Your recording and transcription have been saved',
        variant: 'success',
      });
    }
  };

  const playRecording = () => {
    if (audioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const deleteRecording = () => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setHasRecording(false);
    setRecordingTime(0);
    setTranscribedText('');
    audioChunksRef.current = [];
  };

  // Handle audio ended
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.onended = () => {
        setIsPlaying(false);
      };
    }
  }, [audioUrl]);

  // Cleanup audio URL and speech recognition on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (speechRecognitionRef.current) {
        try {
          speechRecognitionRef.current.stop();
        } catch (e) {
          // Already stopped
        }
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Filter handlers
  const filterDistrictsFromCache = useCallback((query: string) => {
    const cached = getFromCache<FilterSearchResult[]>(getCacheKey('districts', 'addnewbahi')) || [];
    if (!query.trim()) {
      setDistrictOptions(deduplicateByName(cached));
    } else {
      const filtered = cached.filter((item) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
      setDistrictOptions(deduplicateByName(filtered));
    }
  }, []);

  const filterVillagesFromCache = useCallback((query: string) => {
    const allVillages = getFromCache<FilterSearchResult[]>(getCacheKey('villages', 'addnewbahi')) || [];
    if (allVillages.length === 0) return; // Don't overwrite if cache is empty

    let filtered = allVillages;

    // Only filter by district if villages have that property
    if (selectedDistrict) {
      const districtFiltered = filtered.filter((v: any) => v.district === selectedDistrict);
      if (districtFiltered.length > 0) {
        filtered = districtFiltered;
      }
    }

    // Filter by search query
    if (query.trim()) {
      filtered = filtered.filter((item) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    setVillageOptions(deduplicateByName(filtered));
  }, [selectedDistrict]);

  const filterCastesFromCache = useCallback((query: string) => {
    const allCastes = getFromCache<FilterSearchResult[]>(getCacheKey('castes', 'addnewbahi')) || [];
    if (allCastes.length === 0) return; // Don't overwrite if cache is empty

    let filtered = allCastes;

    // Only filter by district/village if they have matching properties
    if (selectedDistrict) {
      const districtFiltered = filtered.filter((c: any) => c.district === selectedDistrict);
      if (districtFiltered.length > 0) {
        filtered = districtFiltered;
      }
    }
    if (selectedVillage) {
      const villageFiltered = filtered.filter((c: any) => c.village === selectedVillage);
      if (villageFiltered.length > 0) {
        filtered = villageFiltered;
      }
    }

    // Filter by search query
    if (query.trim()) {
      filtered = filtered.filter((item) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    setCasteOptions(deduplicateByName(filtered));
  }, [selectedDistrict, selectedVillage]);

  const filterGotrasFromCache = useCallback((query: string) => {
    const allGotras = getFromCache<FilterSearchResult[]>(getCacheKey('gotras', 'addnewbahi')) || [];
    if (allGotras.length === 0) return; // Don't overwrite if cache is empty

    let filtered = allGotras;

    // Only filter by parent filters if gotras have those properties
    if (selectedDistrict) {
      const districtFiltered = filtered.filter((g: any) => g.district === selectedDistrict);
      if (districtFiltered.length > 0) {
        filtered = districtFiltered;
      }
    }
    if (selectedVillage) {
      const villageFiltered = filtered.filter((g: any) => g.village === selectedVillage);
      if (villageFiltered.length > 0) {
        filtered = villageFiltered;
      }
    }
    if (selectedCaste) {
      const casteFiltered = filtered.filter((g: any) => g.caste === selectedCaste);
      if (casteFiltered.length > 0) {
        filtered = casteFiltered;
      }
    }

    // Filter by search query
    if (query.trim()) {
      filtered = filtered.filter((item) =>
        item.name.toLowerCase().includes(query.toLowerCase())
      );
    }
    setGotraOptions(deduplicateByName(filtered));
  }, [selectedDistrict, selectedVillage, selectedCaste]);

  // Navigation
  const canProceedToStep2 = () => {
    if (inputMethod === 'keyboard') return entryText.trim().length > 0;
    if (inputMethod === 'voice') return hasRecording || transcribedText.trim().length > 0 || voiceDescription.trim().length > 0;
    if (inputMethod === 'handwriting') return hasDrawing || handwritingText.trim().length > 0;
    return false;
  };

  const canProceedToStep3 = () => {
    return selectedDistrict || selectedVillage || selectedCaste || selectedGotra;
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!selectedBook) {
      toast({
        title: 'No Book Selected',
        description: 'Please select a book to save the entry.',
        variant: 'destructive',
      });
      return;
    }

    // Determine the text data based on input method
    let textData = '';
    if (inputMethod === 'keyboard') {
      textData = entryText.trim();
    } else if (inputMethod === 'voice') {
      // Prefer transcribed text, fall back to voice description
      textData = transcribedText.trim() || voiceDescription.trim();
    } else if (inputMethod === 'handwriting') {
      textData = handwritingText.trim();
    }

    if (!textData) {
      toast({
        title: 'No Content',
        description: 'Please enter some text content before submitting.',
        variant: 'destructive',
      });
      return;
    }

    // Prepare the API request body
    const requestData: CreateDocumentDetailParams = {
      master_id: selectedBook.master_id,
      district: selectedDistrict || undefined,
      village: selectedVillage || undefined,
      caste: selectedCaste || undefined,
      sub_caste: selectedGotra || undefined,
      data: textData,
      type: 'text' // This is a text entry
    };

    console.log('Submitting document detail:', requestData);

    setIsSubmitting(true);

    try {
      const response = await documentMasterService.createDocumentDetail(requestData);

      if (response.success) {
        toast({
          title: 'Entry Submitted',
          description: 'Your Bahi entry has been saved successfully.',
          variant: 'success',
        });

        // Reset form after successful submission
        setEntryText('');
        setTranscribedText('');
        setVoiceDescription('');
        setHandwritingText('');
        setHasDrawing(false);
        setHasRecording(false);
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
          setAudioUrl(null);
        }
        setRecordingTime(0);
        setCurrentStep(1);
        setSelectedBook(null);

        // Clear canvas if it exists
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          }
        }
      } else {
        toast({
          title: 'Submission Failed',
          description: 'Failed to save the entry. Please try again.',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      console.error('Failed to submit entry:', error);
      toast({
        title: 'Submission Error',
        description: error?.message || 'An error occurred while saving. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle discard/cancel
  const handleDiscard = () => {
    // Reset all form state
    setEntryText('');
    setTranscribedText('');
    setVoiceDescription('');
    setHandwritingText('');
    setHasDrawing(false);
    setHasRecording(false);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setRecordingTime(0);
    setSelectedDistrict('');
    setSelectedVillage('');
    setSelectedCaste('');
    setSelectedGotra('');
    setSelectedBook(null);
    setCurrentStep(1);

    // Clear canvas if it exists
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    // Navigate back to dashboard or previous page
    navigate(-1);
  };

  // Render stepper
  const renderStepper = () => (
    <div className="w-full mb-8 px-4">
      <div className="flex items-start justify-center">
        {STEPS.map((step, index) => (
          <React.Fragment key={step.number}>
            {/* Step circle and text */}
            <div className="flex flex-col items-center w-[140px] sm:w-[160px]">
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all flex-shrink-0',
                  currentStep > step.number
                    ? 'bg-teal-600 text-white'
                    : currentStep === step.number
                    ? 'bg-teal-600 text-white ring-4 ring-teal-100'
                    : 'bg-gray-200 text-gray-500'
                )}
              >
                {currentStep > step.number ? (
                  <Check className="w-5 h-5" />
                ) : (
                  step.number
                )}
              </div>
              <div className="mt-2 text-center">
                <p className={cn(
                  'text-sm font-medium',
                  currentStep >= step.number ? 'text-teal-700' : 'text-gray-400'
                )}>
                  {step.title}
                </p>
                <p className="text-xs text-gray-500 hidden sm:block">
                  {step.subtitle}
                </p>
              </div>
            </div>

            {/* Connector line */}
            {index < STEPS.length - 1 && (
              <div className="flex items-center h-10 flex-shrink-0">
                <div className={cn(
                  'h-0.5 w-8 sm:w-16 lg:w-24',
                  currentStep > step.number ? 'bg-teal-600' : 'bg-gray-200'
                )} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );

  // Render Step 1: Create Entry
  const renderStep1 = () => (
    <div className="space-y-6">
      {/* Input method selection */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-md mx-auto">
        <button
          onClick={() => setInputMethod('keyboard')}
          className={cn(
            'flex flex-col items-center justify-center gap-1 sm:gap-2 p-3 sm:p-6 rounded-xl border-2 transition-all',
            inputMethod === 'keyboard'
              ? 'border-teal-600 bg-teal-50 text-teal-700'
              : 'border-gray-200 hover:border-teal-300 hover:bg-gray-50'
          )}
        >
          <Keyboard className="w-6 h-6 sm:w-8 sm:h-8" />
          <span className="font-medium text-xs sm:text-sm">Keyboard</span>
        </button>

        <button
          onClick={() => setInputMethod('voice')}
          className={cn(
            'flex flex-col items-center justify-center gap-1 sm:gap-2 p-3 sm:p-6 rounded-xl border-2 transition-all',
            inputMethod === 'voice'
              ? 'border-teal-600 bg-teal-50 text-teal-700'
              : 'border-gray-200 hover:border-teal-300 hover:bg-gray-50'
          )}
        >
          <Mic className="w-6 h-6 sm:w-8 sm:h-8" />
          <span className="font-medium text-xs sm:text-sm">Voice</span>
        </button>

        <button
          onClick={() => setInputMethod('handwriting')}
          className={cn(
            'flex flex-col items-center justify-center gap-1 sm:gap-2 p-3 sm:p-6 rounded-xl border-2 transition-all',
            inputMethod === 'handwriting'
              ? 'border-teal-600 bg-teal-50 text-teal-700'
              : 'border-gray-200 hover:border-teal-300 hover:bg-gray-50'
          )}
        >
          <PenTool className="w-6 h-6 sm:w-8 sm:h-8" />
          <span className="font-medium text-xs sm:text-sm">Handwriting</span>
        </button>
      </div>

      {/* Input area based on selected method */}
      <Card className="border-gray-200">
        <CardContent className="p-4 sm:p-6">
          {inputMethod === 'keyboard' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Type your entry</h3>
              <TransliterateTextarea
                value={entryText}
                onChange={setEntryText}
                placeholder="Enter your Bahi entry text here..."
                className="min-h-[200px] text-base"
                rows={8}
              />
            </div>
          )}

          {inputMethod === 'voice' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Record your entry</h3>

              {/* Error message */}
              {recordingError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-sm">{recordingError}</p>
                </div>
              )}

              {/* Recording controls */}
              <div className="flex flex-col items-center gap-6 py-6 bg-gray-50 rounded-xl">
                {/* Timer display */}
                <div className={cn(
                  "text-4xl font-mono transition-colors",
                  isRecording ? "text-red-600" : "text-gray-700"
                )}>
                  {formatTime(recordingTime)}
                </div>

                {/* Recording wave animation and transcribing indicator */}
                {isRecording && (
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className="w-1 bg-red-500 rounded-full animate-pulse"
                          style={{
                            height: `${Math.random() * 20 + 10}px`,
                            animationDelay: `${i * 0.1}s`
                          }}
                        />
                      ))}
                    </div>
                    {isTranscribing && (
                      <div className="flex items-center gap-2 text-teal-600">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-xs">हिंदी में लिख रहा है...</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Record/Stop button */}
                <div className="flex gap-4 items-center">
                  {!isRecording ? (
                    <Button
                      onClick={startRecording}
                      size="lg"
                      className="bg-red-500 hover:bg-red-600 text-white rounded-full w-20 h-20 shadow-lg hover:shadow-xl transition-all"
                      disabled={hasRecording}
                    >
                      <Mic className="w-8 h-8" />
                    </Button>
                  ) : (
                    <Button
                      onClick={stopRecording}
                      size="lg"
                      className="bg-red-600 hover:bg-red-700 text-white rounded-full w-20 h-20 shadow-lg animate-pulse"
                    >
                      <Square className="w-8 h-8" />
                    </Button>
                  )}
                </div>

                <p className="text-sm text-gray-500">
                  {isRecording
                    ? 'हिंदी में बोलें - आपकी आवाज़ टेक्स्ट में बदलेगी'
                    : hasRecording
                      ? 'Recording saved! Play or delete to re-record'
                      : 'Click the microphone to start recording in Hindi'}
                </p>
              </div>

              {/* Audio Player - shown after recording */}
              {audioUrl && (
                <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Button
                        onClick={playRecording}
                        size="sm"
                        className={cn(
                          "rounded-full w-12 h-12",
                          isPlaying
                            ? "bg-teal-600 hover:bg-teal-700"
                            : "bg-teal-500 hover:bg-teal-600"
                        )}
                      >
                        {isPlaying ? (
                          <Pause className="w-5 h-5 text-white" />
                        ) : (
                          <Play className="w-5 h-5 text-white ml-0.5" />
                        )}
                      </Button>
                      <div>
                        <p className="font-medium text-teal-800">Recording saved</p>
                        <p className="text-sm text-teal-600">Duration: {formatTime(recordingTime)}</p>
                      </div>
                    </div>
                    <Button
                      onClick={deleteRecording}
                      variant="outline"
                      size="sm"
                      className="gap-2 text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Re-record
                    </Button>
                  </div>
                  {/* Hidden audio element for playback */}
                  <audio ref={audioRef} src={audioUrl} />
                </div>
              )}

              {/* Transcribed Text Display */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    हिंदी ट्रांसक्रिप्शन (Hindi Transcription)
                  </label>
                  {(isRecording || isTranscribing) && (
                    <div className="flex items-center gap-1 text-teal-600">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span className="text-xs">Live transcription...</span>
                    </div>
                  )}
                </div>
                <Textarea
                  value={transcribedText}
                  onChange={(e) => setTranscribedText(e.target.value)}
                  placeholder={isRecording ? "आपकी आवाज़ यहाँ टेक्स्ट में दिखेगी..." : "हिंदी में बोलें - रिकॉर्डिंग शुरू करें"}
                  className="min-h-[150px] resize-none text-lg bg-gray-50 border-gray-300"
                  dir="auto"
                />
                <p className="text-xs text-gray-500">
                  आप ट्रांसक्रिप्ट को मैन्युअली भी एडिट कर सकते हैं (You can also manually edit the transcription)
                </p>
              </div>

              {/* Additional Notes (optional) */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Additional notes (optional)
                </label>
                <Textarea
                  value={voiceDescription}
                  onChange={(e) => setVoiceDescription(e.target.value)}
                  placeholder="Add any additional notes or context..."
                  className="min-h-[80px] resize-none"
                />
              </div>
            </div>
          )}

          {inputMethod === 'handwriting' && (
            <div className="space-y-6">
              {/* Header with title and controls */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h3 className="text-lg font-medium text-gray-900">Write your entry</h3>
                <div className="flex flex-wrap items-center gap-2">
                  {/* Language selector */}
                  <div className="flex items-center border rounded-lg overflow-hidden">
                    <button
                      onClick={() => setHandwritingLanguage('hi')}
                      className={cn(
                        'px-3 py-1.5 text-sm font-medium transition-colors',
                        handwritingLanguage === 'hi'
                          ? 'bg-teal-600 text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-100'
                      )}
                    >
                      हिंदी
                    </button>
                    <button
                      onClick={() => setHandwritingLanguage('en')}
                      className={cn(
                        'px-3 py-1.5 text-sm font-medium transition-colors',
                        handwritingLanguage === 'en'
                          ? 'bg-teal-600 text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-100'
                      )}
                    >
                      English
                    </button>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      clearCanvas();
                      setHandwritingText('');
                    }}
                    className="gap-2 text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Clear All</span>
                    <span className="sm:hidden">Clear</span>
                  </Button>
                </div>
              </div>

              {/* Canvas for handwriting */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <label className="text-sm font-medium text-gray-700">Drawing Canvas</label>
                  <span className="text-xs text-gray-400">
                    Write one character/word at a time for best results
                  </span>
                </div>
                <div className="border-2 border-gray-300 rounded-xl overflow-hidden shadow-inner bg-white relative">
                  <canvas
                    ref={canvasRef}
                    width={800}
                    height={300}
                    className="w-full bg-white cursor-crosshair touch-none"
                    style={{ minHeight: '200px' }}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                  />
                  {/* Recognizing overlay */}
                  {isRecognizing && (
                    <div className="absolute inset-0 bg-white/50 flex items-center justify-center">
                      <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow">
                        <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
                        <span className="text-sm text-gray-700">Recognizing...</span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <p className="text-sm text-gray-500">
                    Use your mouse, stylus, or finger to write
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleManualRecognize}
                      disabled={isRecognizing}
                      className="gap-1 text-teal-600 border-teal-200 hover:bg-teal-50"
                    >
                      {isRecognizing ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Check className="w-3 h-3" />
                      )}
                      Recognize
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearCanvas}
                      className="gap-1 text-gray-500 hover:text-gray-700"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Clear
                    </Button>
                  </div>
                </div>
              </div>

              {/* Text output area */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700">
                      Recognized Text
                    </label>
                    {isRecognizing && (
                      <div className="flex items-center gap-1 text-teal-600">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-xs">Recognizing...</span>
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">
                    Text appears automatically after you write
                  </span>
                </div>
                <Textarea
                  value={handwritingText}
                  onChange={(e) => setHandwritingText(e.target.value)}
                  placeholder="Write on the canvas above and the text will appear here automatically. You can also edit or type directly..."
                  className="min-h-[120px] resize-none bg-gray-50 border-gray-300 text-base sm:text-lg"
                />
                <p className="text-xs text-gray-500">
                  Handwriting is automatically recognized after 1 second. You can also edit the text manually.
                </p>
              </div>

              {/* Status indicator */}
              {(hasDrawing || handwritingText.trim()) && (
                <div className="flex items-start sm:items-center gap-2 p-3 bg-teal-50 border border-teal-200 rounded-lg">
                  <Check className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5 sm:mt-0" />
                  <p className="text-sm text-teal-700">
                    {hasDrawing && handwritingText.trim()
                      ? 'Handwriting and text captured'
                      : hasDrawing
                        ? 'Handwriting captured - add text for better searchability'
                        : 'Text entered - add handwriting if needed'}
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // Render Step 2: Select Filter
  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        {/* District */}
        <div className="relative" ref={districtRef}>
          <label className="text-sm font-medium text-gray-700 mb-2 block">District</label>
          <div className="relative" onFocus={() => { setShowDistrictDropdown(true); if (districtOptions.length === 0) filterDistrictsFromCache(selectedDistrict); }}>
            <TransliterateInput
              value={selectedDistrict}
              onChange={(value) => {
                setSelectedDistrict(value);
                setShowDistrictDropdown(true);
                filterDistrictsFromCache(value);
              }}
              onClear={() => {
                setSelectedDistrict('');
                setSelectedVillage('');
                setSelectedCaste('');
                setSelectedGotra('');
                setShowDistrictDropdown(false);
              }}
              placeholder="Select district..."
              className="h-11 w-full bg-white border border-gray-300 rounded-lg pr-20"
            />
          </div>
          {showDistrictDropdown && districtOptions.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {districtOptions.map((option) => (
                <div
                  key={option._id}
                  className="px-3 py-2 text-sm cursor-pointer hover:bg-teal-50 hover:text-teal-700"
                  onClick={() => {
                    setSelectedDistrict(option.name);
                    setShowDistrictDropdown(false);
                    setSelectedVillage('');
                    setSelectedCaste('');
                    setSelectedGotra('');
                  }}
                >
                  {option.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Village */}
        <div className="relative" ref={villageRef}>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Village</label>
          <div className="relative" onFocus={() => { setShowVillageDropdown(true); if (villageOptions.length === 0) filterVillagesFromCache(selectedVillage); }}>
            <TransliterateInput
              value={selectedVillage}
              onChange={(value) => {
                setSelectedVillage(value);
                setShowVillageDropdown(true);
                filterVillagesFromCache(value);
              }}
              onClear={() => {
                setSelectedVillage('');
                setSelectedCaste('');
                setSelectedGotra('');
                setShowVillageDropdown(false);
              }}
              placeholder="Select village..."
              className="h-11 w-full bg-white border border-gray-300 rounded-lg pr-20"
            />
          </div>
          {showVillageDropdown && villageOptions.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {villageOptions.map((option) => (
                <div
                  key={option._id}
                  className="px-3 py-2 text-sm cursor-pointer hover:bg-teal-50 hover:text-teal-700"
                  onClick={() => {
                    setSelectedVillage(option.name);
                    setShowVillageDropdown(false);
                    setSelectedCaste('');
                    setSelectedGotra('');
                  }}
                >
                  {option.name}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Caste */}
        <div className="relative" ref={casteRef}>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Caste</label>
          <div className="relative" onFocus={() => { setShowCasteDropdown(true); if (casteOptions.length === 0) filterCastesFromCache(selectedCaste); }}>
            <TransliterateInput
              value={selectedCaste}
              onChange={(value) => {
                setSelectedCaste(value);
                setShowCasteDropdown(true);
                filterCastesFromCache(value);
              }}
              onClear={() => {
                setSelectedCaste('');
                setSelectedGotra('');
                setShowCasteDropdown(false);
              }}
              placeholder="Select caste..."
              className="h-11 w-full bg-white border border-gray-300 rounded-lg pr-20"
            />
          </div>
          {showCasteDropdown && (isLoadingCastes || casteOptions.length > 0) && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {isLoadingCastes ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
                  <span className="ml-2 text-sm text-gray-500">Loading castes...</span>
                </div>
              ) : casteOptions.length > 0 ? (
                casteOptions.map((option) => (
                  <div
                    key={option._id}
                    className="px-3 py-2 text-sm cursor-pointer hover:bg-teal-50 hover:text-teal-700"
                    onClick={() => {
                      setSelectedCaste(option.name);
                      setShowCasteDropdown(false);
                      setSelectedGotra('');
                    }}
                  >
                    {option.name}
                  </div>
                ))
              ) : (
                <div className="px-3 py-2 text-sm text-gray-500">No castes found</div>
              )}
            </div>
          )}
        </div>

        {/* Gotra */}
        <div className="relative" ref={gotraRef}>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Subcaste/Gotra</label>
          <div className="relative" onFocus={() => { setShowGotraDropdown(true); if (gotraOptions.length === 0) filterGotrasFromCache(selectedGotra); }}>
            <TransliterateInput
              value={selectedGotra}
              onChange={(value) => {
                setSelectedGotra(value);
                setShowGotraDropdown(true);
                filterGotrasFromCache(value);
              }}
              onClear={() => {
                setSelectedGotra('');
                setShowGotraDropdown(false);
              }}
              placeholder="Select gotra..."
              className="h-11 w-full bg-white border border-gray-300 rounded-lg pr-20"
            />
          </div>
          {showGotraDropdown && (isLoadingGotras || gotraOptions.length > 0) && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {isLoadingGotras ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
                  <span className="ml-2 text-sm text-gray-500">Loading gotras...</span>
                </div>
              ) : gotraOptions.length > 0 ? (
                gotraOptions.map((option) => (
                  <div
                    key={option._id}
                    className="px-3 py-2 text-sm cursor-pointer hover:bg-teal-50 hover:text-teal-700"
                    onClick={() => {
                      setSelectedGotra(option.name);
                      setShowGotraDropdown(false);
                    }}
                  >
                    {option.name}
                  </div>
                ))
              ) : (
                <div className="px-3 py-2 text-sm text-gray-500">No gotras found</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Render Step 3: Choose Book
  const renderStep3 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Select a Bahi Book</h3>

      {isLoadingBooks ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        </div>
      ) : books.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {books.map((book) => (
            <div
              key={book.master_id}
              onClick={() => setSelectedBook(book)}
              className={cn(
                'p-4 rounded-xl border-2 cursor-pointer transition-all hover:shadow-md',
                selectedBook?.master_id === book.master_id
                  ? 'border-teal-600 bg-teal-50'
                  : 'border-gray-200 hover:border-teal-300'
              )}
            >
              <div className="flex flex-col items-center gap-3">
                <div className={cn(
                  'w-16 h-16 rounded-lg flex items-center justify-center',
                  selectedBook?.master_id === book.master_id
                    ? 'bg-teal-600 text-white'
                    : 'bg-gray-100 text-gray-600'
                )}>
                  <BookOpen className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <p className="font-medium text-sm text-gray-900 line-clamp-2">
                    {book.document_name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {book.total_pages} pages
                  </p>
                </div>
                {selectedBook?.master_id === book.master_id && (
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-teal-600 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No books found matching your filters</p>
          <p className="text-sm text-gray-400 mt-1">Try adjusting your filter criteria</p>
        </div>
      )}
    </div>
  );

  return (
    <PermissionGate featureCode={FEATURES.ADD_NEW_ENTRY} action="create">
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Add New Bahi Entry</h1>
          <p className="text-gray-500 mt-2">Create a new entry in your heritage records</p>
        </div>

        {/* Stepper */}
        {renderStepper()}

        {/* Step Content */}
        <Card className="border-gray-200 shadow-sm">
          <CardContent className="p-8">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            <Button
              variant="outline"
              onClick={handleDiscard}
              className="gap-2 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="w-4 h-4" />
              Discard
            </Button>
          </div>

          {currentStep < 3 ? (
            <Button
              onClick={handleNext}
              disabled={
                (currentStep === 1 && !canProceedToStep2()) ||
                (currentStep === 2 && !canProceedToStep3())
              }
              className="gap-2 bg-teal-600 hover:bg-teal-700"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={!selectedBook || isSubmitting}
              className="gap-2 bg-teal-600 hover:bg-teal-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Entry
                  <Check className="w-4 h-4" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </PermissionGate>
  );
};

export default AddNewBahi;
