import type { Language } from '../types';

export type TranslationStrings = {
  greeting: string;
  appName: string;
  tapToSpeak: string;
  listening: string;
  speaking: string;
  stopListening: string;
  stopSpeaking: string;
  day: string;
  scanPrescription: string;
  simulateCall: string;
  morning: string;
  afternoon: string;
  night: string;
  taken: string;
  snoozed: string;
  pending: string;
  missed: string;
  beforeFood: string;
  afterFood: string;
  withFood: string;
  repeat: string;
  slower: string;
  stop: string;
  tookIt: string;
  snooze15: string;
  reschedule15: string;
  noiseRecoveryQuestion: string;
  cloudActive: string;
  keyNotSet: string;
  speedNormal: string;
  speedSlow: string;
  scanTitle: string;
  scanSubtitle: string;
  uploadStripPhoto: string;
  instantDemoScan: string;
  readingStrip: string;
  ongoing: string;
  callTitle: string;
  callSubtitle: string;
  callConnected: string;
  answerCall: string;
  declineCall: string;
  confirmTaken: string;
  confirmSnooze: string;
  selectMedicine: string;
  dailySchedule: string;
  chooseLanguage: string;
  allCommands: string;
  trySaying: string;
  doctorLog: string;
  doctorLogSubtitle: string;
  noSymptomsLogged: string;
  resetDemo: string;
  lowStock: string;
  tabletsLeft: string;
  refill10: string;
  pausedLabel: string;
  safetyTitle: string;
  safetyDisclaimer: string;
  symptomSavedTitle: string;
  crossReferenced: string;
  newMedicineAdded: string;
  scheduleSummaryTitle: string;
  missedPrompt: string;
  closeLabel: string;
  dismissLabel: string;
  tapToMark: string;
  tapToUndo: string;
  speechUnsupportedHint: string;
  uploadError: string;
  readingPrescription: string;
  uploadDropHint: string;
};

export const translations: Record<Language, TranslationStrings> = {
  hi: {
    greeting: 'नमस्ते! मैं दवाई साथी हूँ। आपकी दवाई की जानकारी आसान भाषा में बताऊँगा।',
    appName: 'दवाई साथी',
    tapToSpeak: 'बोलकर पूछें',
    listening: 'सुन रही हूँ...',
    speaking: 'बोल रही हूँ...',
    stopListening: 'सुनना बंद करें',
    stopSpeaking: 'बोलना बंद करें',
    day: 'दिन',
    scanPrescription: 'दवाई स्कैन करें',
    simulateCall: 'कॉल डेमो',
    morning: 'सुबह',
    afternoon: 'दोपहर',
    night: 'रात',
    taken: 'ले ली',
    snoozed: 'बाद में',
    pending: 'बाकी',
    missed: 'छूट गई',
    beforeFood: 'खाने से पहले',
    afterFood: 'खाने के बाद',
    withFood: 'खाने के साथ',
    repeat: 'फिर सुनें',
    slower: 'धीरे बोलें',
    stop: 'रुकें',
    tookIt: 'हाँ, ले ली',
    snooze15: '15 मिनट बाद',
    reschedule15: '15 मिनट बाद याद दिलाएं',
    noiseRecoveryQuestion: 'क्या आपने गोली ले ली है, या 15 मिनट बाद याद दिलाऊं?',
    cloudActive: 'Cloud Voice AI Active',
    keyNotSet: 'Cloud API: key not set · Browser Voice Active',
    speedNormal: 'सामान्य',
    speedSlow: 'धीमी आवाज़',
    scanTitle: 'दवाई स्कैन',
    scanSubtitle: 'नीचे से दवाई चुनें या पर्ची की फोटो लें',
    uploadStripPhoto: 'पत्ते / पर्ची की फोटो अपलोड करें',
    instantDemoScan: 'तुरंत डेमो स्कैन',
    readingStrip: 'दवाई का पत्ता पढ़ा जा रहा है...',
    ongoing: 'रोज़',
    callTitle: 'दवाई साथी रिमाइंडर',
    callSubtitle: 'दवाई लेने का समय हो गया है',
    callConnected: 'जुड़ा हुआ · आवाज़ सक्रिय',
    answerCall: 'उठाएं',
    declineCall: 'बाद में',
    confirmTaken: 'शुक्रिया, नोट कर लिया!',
    confirmSnooze: '15 मिनट बाद याद दिलाएंगे',
    selectMedicine: 'मेरी दवाइयाँ',
    dailySchedule: 'आज की दवाई',
    chooseLanguage: 'भाषा चुनें',
    allCommands: 'सभी वॉइस कमांड',
    trySaying: 'बोलकर आज़माएं',
    doctorLog: 'डॉक्टर विज़िट लॉग',
    doctorLogSubtitle: 'आज के लक्षण और दवाइयों का हिसाब',
    noSymptomsLogged: 'अभी कोई लक्षण या साइड-इफेक्ट दर्ज नहीं है।',
    resetDemo: 'डेमो डेटा रीसेट करें',
    lowStock: 'कम स्टॉक',
    tabletsLeft: 'बची हैं',
    refill10: '+10 रिफिल जोड़ें',
    pausedLabel: 'कोर्स बंद',
    safetyTitle: 'सुरक्षा सलाह',
    safetyDisclaimer: 'किसी भी बदलाव से पहले अपने डॉक्टर या फार्मासिस्ट से सलाह लें।',
    symptomSavedTitle: 'लक्षण डॉक्टर लॉग में सेव हुआ',
    crossReferenced: 'संबद्ध दवाई',
    newMedicineAdded: 'नई दवाई जुड़ गई',
    scheduleSummaryTitle: 'आज का शेड्यूल',
    missedPrompt: 'यह खुराक छूट गई है। क्या 15 मिनट बाद याद दिलाऊं?',
    closeLabel: 'बंद करें',
    dismissLabel: 'हटाएं',
    tapToMark: 'लेने पर दबाएं',
    tapToUndo: 'वापस बदलें',
    speechUnsupportedHint: 'माइक उपलब्ध नहीं? नीचे दिए वॉइस बटन दबाकर टेस्ट करें।',
    uploadError: 'पर्ची पढ़ने में दिक्कत आई। कृपया साफ फोटो या PDF चुनें।',
    readingPrescription: 'पर्ची से दवाइयाँ और खुराक निकाली जा रही हैं...',
    uploadDropHint: 'डॉक्टर की पर्ची की फोटो, PDF या रसीद यहाँ चुनें',
  },
  mr: {
    greeting: 'नमस्कार! मी दवाई साथी आहे. तुमच्या औषधाची माहिती सोप्या भाषेत सांगतो.',
    appName: 'दवाई साथी',
    tapToSpeak: 'बोलून विचारा',
    listening: 'ऐकत आहे...',
    speaking: 'बोलत आहे...',
    stopListening: 'ऐकणे थांबवा',
    stopSpeaking: 'बोलणे थांबवा',
    day: 'दिवस',
    scanPrescription: 'औषध स्कैन करा',
    simulateCall: 'कॉल डेमो',
    morning: 'सकाळ',
    afternoon: 'दुपार',
    night: 'रात्र',
    taken: 'घेतली',
    snoozed: 'नंतर',
    pending: 'बाकी',
    missed: 'राहिली',
    beforeFood: 'जेवणापूर्वी',
    afterFood: 'जेवणानंतर',
    withFood: 'जेवणासोबत',
    repeat: 'पुन्हा ऐका',
    slower: 'हळू बोला',
    stop: 'थांबा',
    tookIt: 'हो, घेतली',
    snooze15: '15 मिनिटांनी',
    reschedule15: '15 मिनिटांनी आठवण करा',
    noiseRecoveryQuestion: 'तुम्ही गोळी घेतली का, की 15 मिनिटांनी आठवण करू?',
    cloudActive: 'Cloud Voice AI Active',
    keyNotSet: 'Cloud API: key not set · Browser Voice Active',
    speedNormal: 'सामान्य',
    speedSlow: 'हळू आवाज',
    scanTitle: 'औषध स्कैन',
    scanSubtitle: 'खालून औषध निवडा किंवा प्रिस्क्रिप्शनचा फोटो घ्या',
    uploadStripPhoto: 'औषधाच्या पत्त्याचा फोटो अपलोड करा',
    instantDemoScan: 'झटपट डेमो स्कैन',
    readingStrip: 'औषधाचा पत्ता वाचला जात आहे...',
    ongoing: 'रोज',
    callTitle: 'दवाई साथी स्मरण',
    callSubtitle: 'औषध घेण्याची वेळ झाली',
    callConnected: 'जोडलेले · आवाज सुरू',
    answerCall: 'उत्तर द्या',
    declineCall: 'नंतर',
    confirmTaken: 'धन्यवाद, नोंद केले!',
    confirmSnooze: '15 मिनिटांनी आठवण',
    selectMedicine: 'माझी औषधे',
    dailySchedule: 'आजचे औषध',
    chooseLanguage: 'भाषा निवडा',
    allCommands: 'सर्व व्हॉइस कमांड्स',
    trySaying: 'बोलून पहा',
    doctorLog: 'डॉक्टर व्हिजिट लॉग',
    doctorLogSubtitle: 'आजची लक्षणे व औषधांचा तपशील',
    noSymptomsLogged: 'अजून कोणतेही लक्षण नोंदवलेले नाही.',
    resetDemo: 'डेमो डेटा रीसेट करा',
    lowStock: 'कमी साठा',
    tabletsLeft: 'शिल्लक',
    refill10: '+10 रिफिल जोडा',
    pausedLabel: 'थांबवले',
    safetyTitle: 'सुरक्षा सल्ला',
    safetyDisclaimer: 'कोणत्याही बदलापूर्वी डॉक्टरांचा किंवा फार्मासिस्टचा सल्ला घ्या.',
    symptomSavedTitle: 'लक्षण डॉक्टर लॉगमध्ये जतन केले',
    crossReferenced: 'संबंधित औषध',
    newMedicineAdded: 'नवीन औषध जोडले',
    scheduleSummaryTitle: 'आजचे वेळापत्रक',
    missedPrompt: 'ही वेळ चुकली आहे. 15 मिनिटांनी आठवण करू का?',
    closeLabel: 'बंद करा',
    dismissLabel: 'काढून टाका',
    tapToMark: 'घेतल्यास दाबा',
    tapToUndo: 'मागे बदला',
    speechUnsupportedHint: 'माइक नसेल तर खालील व्हॉइस बटणे वापरून तपासा.',
    uploadError: 'प्रिस्क्रिप्शन वाचताना अडचण आली. कृपया स्पष्ट फोटो किंवा PDF निवडा.',
    readingPrescription: 'प्रिस्क्रिप्शनमधून औषधे आणि डोस वाचत आहे...',
    uploadDropHint: 'डॉक्टरांचे प्रिस्क्रिप्शन फोटो, PDF किंवा पावती निवडा',
  },
  ta: {
    greeting: 'வணக்கம்! நான் மருந்து தோழன். உங்கள் மருந்து தகவலை எளிய தமிழில் சொல்வேன்.',
    appName: 'மருந்து தோழன்',
    tapToSpeak: 'பேசி கேளுங்கள்',
    listening: 'கேட்கிறேன்...',
    speaking: 'பேசுகிறேன்...',
    stopListening: 'கேட்பதை நிறுத்து',
    stopSpeaking: 'பேசுவதை நிறுத்து',
    day: 'நாட்கள்',
    scanPrescription: 'மருந்து ஸ்கேன்',
    simulateCall: 'அழைப்பு டெமோ',
    morning: 'காலை',
    afternoon: 'மதியம்',
    night: 'இரவு',
    taken: 'எடுத்தேன்',
    snoozed: 'பிறகு',
    pending: 'நிலுவை',
    missed: 'தவறியது',
    beforeFood: 'சாப்பாட்டுக்கு முன்',
    afterFood: 'சாப்பாட்டுக்குப் பிறகு',
    withFood: 'சாப்பாட்டுடன்',
    repeat: 'மீண்டும்',
    slower: 'மெதுவாக',
    stop: 'நிறுத்து',
    tookIt: 'ஆம், எடுத்தேன்',
    snooze15: '15 நிமிடம் கழித்து',
    reschedule15: '15 நிமிடத்தில் நினைவூட்டு',
    noiseRecoveryQuestion: 'மாத்திரை எடுத்தீர்களா, அல்லது 15 நிமிடம் கழித்து நினைவூட்டவா?',
    cloudActive: 'Cloud Voice AI Active',
    keyNotSet: 'Cloud API: key not set · Browser Voice Active',
    speedNormal: 'சாதாரணம்',
    speedSlow: 'மெதுவான குரல்',
    scanTitle: 'மருந்து ஸ்கேன்',
    scanSubtitle: 'கீழே மருந்தைத் தேர்ந்தெடுக்கவும் அல்லது சீட்டை படம் எடுக்கவும்',
    uploadStripPhoto: 'மருந்து அட்டை படம் பதிவேற்றவும்',
    instantDemoScan: 'உடனடி டெமோ ஸ்கேன்',
    readingStrip: 'மருந்து அட்டை படிக்கப்படுகிறது...',
    ongoing: 'தினமும்',
    callTitle: 'மருந்து தோழன் நினைவூட்டல்',
    callSubtitle: 'மருந்து எடுக்கும் நேரம்',
    callConnected: 'இணைக்கப்பட்டது · குரல் செயலில்',
    answerCall: 'பதிலளி',
    declineCall: 'பிறகு',
    confirmTaken: 'நன்றி, பதிவு செய்தேன்!',
    confirmSnooze: '15 நிமிடத்தில் நினைவூட்டல்',
    selectMedicine: 'என் மருந்துகள்',
    dailySchedule: 'இன்றைய மருந்து',
    chooseLanguage: 'மொழியை தேர்ந்தெடுங்கள்',
    allCommands: 'அனைத்து குரல் கட்டளைகள்',
    trySaying: 'சொல்லிப் பாருங்கள்',
    doctorLog: 'மருத்துவர் குறிப்பு',
    doctorLogSubtitle: 'இன்றைய அறிகுறிகள் & மருந்து சுருக்கம்',
    noSymptomsLogged: 'இன்னும் எந்த அறிகுறியும் பதிவு செய்யப்படவில்லை.',
    resetDemo: 'டெமோ தரவை மீட்டமை',
    lowStock: 'குறைந்த இருப்பு',
    tabletsLeft: 'மீதி',
    refill10: '+10 சேர்',
    pausedLabel: 'நிறுத்தப்பட்டது',
    safetyTitle: 'பாதுகாப்பு ஆலோசனை',
    safetyDisclaimer: 'எந்த மாற்றத்திற்கும் முன் மருத்துவர் அல்லது மருந்தாளரிடம் கேளுங்கள்.',
    symptomSavedTitle: 'மருத்துவர் பதிவில் சேமிக்கப்பட்டது',
    crossReferenced: 'தொடர்புடைய மருந்து',
    newMedicineAdded: 'புதிய மருந்து சேர்க்கப்பட்டது',
    scheduleSummaryTitle: 'இன்றைய அட்டவணை',
    missedPrompt: 'இந்த வேளை தவறியது. 15 நிமிடத்தில் நினைவூட்டவா?',
    closeLabel: 'மூடு',
    dismissLabel: 'நீக்கு',
    tapToMark: 'குறிக்கத் தட்டவும்',
    tapToUndo: 'மீட்டமைக்கத் தட்டவும்',
    speechUnsupportedHint: 'மைக் இல்லையா? கீழே உள்ள குரல் பொத்தான்களைத் தட்டி சோதிக்கவும்.',
    uploadError: 'மருந்துச் சீட்டைப் படிக்க முடியவில்லை. தெளிவான படம் அல்லது PDF பதிவேற்றவும்.',
    readingPrescription: 'மருந்துச் சீட்டிலிருந்து மருந்து & அளவு எடுக்கப்படுகிறது...',
    uploadDropHint: 'மருந்துச் சீட்டு படம், PDF அல்லது ரசீதைத் தேர்ந்தெடுக்கவும்',
  },
  en: {
    greeting:
      'Hello! I am Dawai Saathi. I will help you understand your medicine in simple words.',
    appName: 'Dawai Saathi',
    tapToSpeak: 'Tap & Ask',
    listening: 'Listening...',
    speaking: 'Speaking...',
    stopListening: 'Stop listening',
    stopSpeaking: 'Stop speaking',
    day: 'days',
    scanPrescription: 'Scan Prescription / Strip',
    simulateCall: 'Simulate Dose Call',
    morning: 'Morning',
    afternoon: 'Afternoon',
    night: 'Night',
    taken: 'Taken',
    snoozed: 'Snoozed',
    pending: 'Pending',
    missed: 'Missed',
    beforeFood: 'Before Food',
    afterFood: 'After Food',
    withFood: 'With Food',
    repeat: 'Repeat',
    slower: 'Slower',
    stop: 'Stop',
    tookIt: 'Yes, took it',
    snooze15: 'Remind in 15 min',
    reschedule15: 'Reschedule 15 min',
    noiseRecoveryQuestion:
      'Did you take the tablet, or should I remind you in 15 minutes?',
    cloudActive: 'Cloud Voice AI Active',
    keyNotSet: 'Cloud API: key not set · Browser Voice Active',
    speedNormal: 'Normal',
    speedSlow: 'Slow',
    scanTitle: 'Scan Medicine',
    scanSubtitle: 'Pick a medicine strip below or upload a prescription photo',
    uploadStripPhoto: 'Upload Strip / Prescription Photo',
    instantDemoScan: 'Instant Demo Strip Scan',
    readingStrip: 'Reading medicine strip...',
    ongoing: 'Ongoing',
    callTitle: 'Dawai Saathi Reminder',
    callSubtitle: 'Time to take your medicine',
    callConnected: 'Connected · Voice Active',
    answerCall: 'Answer',
    declineCall: 'Decline',
    confirmTaken: 'Thanks, noted!',
    confirmSnooze: 'Will remind in 15 minutes',
    selectMedicine: 'Medicine Cabinet',
    dailySchedule: "Today's Schedule",
    chooseLanguage: 'Choose Language',
    allCommands: 'All Voice Commands',
    trySaying: 'Try Saying',
    doctorLog: 'Doctor Visit Log',
    doctorLogSubtitle: 'Adherence summary & logged symptoms',
    noSymptomsLogged: 'No symptoms or side effects logged yet.',
    resetDemo: 'Reset Demo Data',
    lowStock: 'Low Stock',
    tabletsLeft: 'left',
    refill10: '+10 Refill',
    pausedLabel: 'Paused',
    safetyTitle: 'Safety Guidance',
    safetyDisclaimer: 'Always consult your doctor or pharmacist before changing doses.',
    symptomSavedTitle: 'Saved to Doctor Visit Log',
    crossReferenced: 'Linked medicine',
    newMedicineAdded: 'Added to Your Schedule',
    scheduleSummaryTitle: 'Daily Schedule Check',
    missedPrompt: 'Dose marked as missed. Reschedule for 15 minutes later?',
    closeLabel: 'Close',
    dismissLabel: 'Dismiss',
    tapToMark: 'Tap to mark taken',
    tapToUndo: 'Tap to undo',
    speechUnsupportedHint: 'No microphone? Tap any voice chip below to test.',
    uploadError: 'Could not read that file. Please try a clear receipt photo, PDF, or text file.',
    readingPrescription: 'Analyzing prescription & extracting medicines and dosages...',
    uploadDropHint: 'Drop or pick a prescription photo, PDF, or receipt',
  },
};
