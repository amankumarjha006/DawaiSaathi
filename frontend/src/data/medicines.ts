import type { Medicine } from '../types';

export const sampleMedicines: Medicine[] = [
  {
    id: 'telma40',
    name: 'Telma 40',
    genericName: 'Telmisartan 40mg',
    pillShape: 'oval',
    pillColor: '#FFFFFF',
    pillColorName: 'White',
    doseTimes: ['morning'],
    mealTiming: 'after_food',
    courseType: 'ongoing',
    courseDays: null,
    stockRemaining: 2,
    paused: false,
    condition: 'Blood Pressure (BP)',
    aliases: ['telma', 'bp', 'blood pressure', 'safed', 'white'],
    localizedInfo: {
      hi: {
        name: 'टेल्मा 40 (सफेद गोली)',
        condition: 'ब्लड प्रेशर (BP)',
        dosageScript:
          'यह सफेद गोली रोज़ सुबह नाश्ता करने के बाद एक बार लेनी है। यह आपका ब्लड प्रेशर कंट्रोल में रखती है।',
        reminderScript:
          'सुबह की BP की गोली का समय हो गया है। अगर नाश्ता हो गया हो तो एक सफेद गोली ले लीजिए।',
        confirmScript:
          'शुक्रिया, आपकी सुबह की दवाई नोट कर ली गई है।',
        snoozeScript:
          'ठीक है, 15 मिनट बाद फिर याद दिलाएंगे। नाश्ता कर लीजिए।',
      },
      mr: {
        name: 'टेल्मा 40 (पांढरी गोळी)',
        condition: 'रक्तदाब (BP)',
        dosageScript:
          'ही पांढरी गोळी रोज सकाळी नाश्ता केल्यानंतर एकदा घ्यायची आहे. ही तुमचा ब्लड प्रेशर नियंत्रणात ठेवते.',
        reminderScript:
          'सकाळच्या BP च्या गोळीची वेळ झाली. नाश्ता झाला असेल तर एक पांढरी गोळी घ्या.',
        confirmScript:
          'धन्यवाद, तुमच्या सकाळच्या औषधाची नोंद केली.',
        snoozeScript:
          'ठीक आहे, 15 मिनिटांनी पुन्हा आठवण करतो. नाश्ता करा.',
      },
      ta: {
        name: 'டெல்மா 40 (வெள்ளை மாத்திரை)',
        condition: 'இரத்த அழுத்தம் (BP)',
        dosageScript:
          'இந்த வெள்ளை மாத்திரையை தினமும் காலை உணவுக்குப் பிறகு ஒரு முறை எடுக்க வேண்டும். இது உங்கள் இரத்த அழுத்தத்தைக் கட்டுப்படுத்தும்.',
        reminderScript:
          'காலை BP மாத்திரை நேரம் ஆகிவிட்டது. காலை உணவு முடிந்திருந்தால் ஒரு வெள்ளை மாத்திரை எடுங்கள்.',
        confirmScript:
          'நன்றி, உங்கள் காலை மருந்து பதிவு செய்யப்பட்டது.',
        snoozeScript:
          'சரி, 15 நிமிடத்தில் மீண்டும் நினைவூட்டுவேன். காலை உணவு சாப்பிடுங்கள்.',
      },
      en: {
        name: 'Telma 40 (White Tablet)',
        condition: 'Blood Pressure (BP)',
        dosageScript:
          'Take this white tablet once every morning after breakfast. It helps keep your blood pressure under control.',
        reminderScript:
          'It is time for your morning BP tablet. If you have finished breakfast, please take one white tablet.',
        confirmScript:
          'Thank you, your morning dose has been noted.',
        snoozeScript:
          'Okay, I will remind you again in 15 minutes. Please have your breakfast.',
      },
    },
  },
  {
    id: 'glycomet_gp1',
    name: 'Glycomet-GP 1',
    genericName: 'Metformin 500mg + Glimepiride 1mg',
    pillShape: 'round',
    pillColor: '#FEF3C7',
    pillColorName: 'Pale Yellow',
    doseTimes: ['morning', 'night'],
    mealTiming: 'before_food',
    courseType: 'ongoing',
    courseDays: null,
    stockRemaining: 8,
    paused: false,
    condition: 'Diabetes (Sugar)',
    aliases: ['glycomet', 'sugar', 'diabetes', 'peeli', 'yellow'],
    localizedInfo: {
      hi: {
        name: 'ग्लाइकोमेट-GP 1 (हल्की पीली गोली)',
        condition: 'डायबिटीज़ (शुगर)',
        dosageScript:
          'यह हल्की पीली गोली दिन में दो बार — सुबह और रात को खाना खाने से पहले एक-एक लेनी है। यह आपका शुगर लेवल कंट्रोल में रखती है।',
        reminderScript:
          'शुगर की गोली का समय हो गया है। खाना खाने से पहले एक हल्की पीली गोली ले लीजिए।',
        confirmScript:
          'शुक्रिया, आपकी शुगर की दवाई नोट कर ली गई है।',
        snoozeScript:
          'ठीक है, 15 मिनट बाद फिर याद दिलाएंगे। खाना खा लीजिए।',
      },
      mr: {
        name: 'ग्लायकोमेट-GP 1 (फिकट पिवळी गोळी)',
        condition: 'मधुमेह (शुगर)',
        dosageScript:
          'ही फिकट पिवळी गोळी दिवसातून दोन वेळा — सकाळी आणि रात्री जेवणापूर्वी एक-एक घ्यायची आहे. ही तुमचा शुगर लेव्हल नियंत्रणात ठेवते.',
        reminderScript:
          'शुगरच्या गोळीची वेळ झाली. जेवणापूर्वी एक फिकट पिवळी गोळी घ्या.',
        confirmScript:
          'धन्यवाद, तुमच्या शुगरच्या औषधाची नोंद केली.',
        snoozeScript:
          'ठीक आहे, 15 मिनिटांनी पुन्हा आठवण करतो. जेवण करा.',
      },
      ta: {
        name: 'கிளைகோமெட்-GP 1 (வெளிர் மஞ்சள் மாத்திரை)',
        condition: 'சர்க்கரை நோய் (சுகர்)',
        dosageScript:
          'இந்த வெளிர் மஞ்சள் மாத்திரையை தினமும் இரண்டு வேளை — காலை மற்றும் இரவு சாப்பாட்டுக்கு முன் எடுக்க வேண்டும். இது உங்கள் சர்க்கரை அளவைக் கட்டுப்படுத்தும்.',
        reminderScript:
          'சுகர் மாத்திரை நேரம் ஆகிவிட்டது. சாப்பாட்டுக்கு முன் ஒரு வெளிர் மஞ்சள் மாத்திரை எடுங்கள்.',
        confirmScript:
          'நன்றி, உங்கள் சுகர் மருந்து பதிவு செய்யப்பட்டது.',
        snoozeScript:
          'சரி, 15 நிமிடத்தில் மீண்டும் நினைவூட்டுவேன். சாப்பிடுங்கள்.',
      },
      en: {
        name: 'Glycomet-GP 1 (Pale Yellow Tablet)',
        condition: 'Diabetes (Sugar)',
        dosageScript:
          'Take this pale yellow tablet twice a day — before breakfast in the morning and before dinner at night. It helps keep your sugar level under control.',
        reminderScript:
          'It is time for your sugar tablet. Please take one pale yellow tablet before your meal.',
        confirmScript:
          'Thank you, your sugar medicine dose has been noted.',
        snoozeScript:
          'Okay, I will remind you again in 15 minutes. Please have your meal.',
      },
    },
  },
  {
    id: 'augmentin625',
    name: 'Augmentin 625 Duo',
    genericName: 'Amoxicillin 500mg + Clavulanate 125mg',
    pillShape: 'caplet',
    pillColor: '#F5F5F5',
    pillColorName: 'Large White',
    doseTimes: ['morning', 'night'],
    mealTiming: 'after_food',
    courseType: 'fixed_days',
    courseDays: 5,
    stockRemaining: 6,
    paused: false,
    condition: 'Infection (Antibiotic)',
    aliases: ['augmentin', 'antibiotic', 'infection', 'badi safed', 'caplet'],
    localizedInfo: {
      hi: {
        name: 'ऑगमेंटिन 625 (बड़ी सफेद गोली)',
        condition: 'इन्फेक्शन (एंटीबायोटिक)',
        dosageScript:
          'यह बड़ी सफेद गोली दिन में दो बार — सुबह और रात, खाना खाने के बाद लेनी है। पूरे 5 दिन तक लेनी है, बीच में बंद मत कीजिए।',
        reminderScript:
          'एंटीबायोटिक की गोली का समय हो गया है। खाना खाने के बाद एक बड़ी सफेद गोली ले लीजिए।',
        confirmScript:
          'शुक्रिया, आपकी एंटीबायोटिक की दवाई नोट कर ली गई है।',
        snoozeScript:
          'ठीक है, 15 मिनट बाद फिर याद दिलाएंगे। पहले खाना खा लीजिए।',
      },
      mr: {
        name: 'ऑगमेंटिन 625 (मोठी पांढरी गोळी)',
        condition: 'संसर्ग (अँटिबायोटिक)',
        dosageScript:
          'ही मोठी पांढरी गोळी दिवसातून दोन वेळा — सकाळी आणि रात्री, जेवणानंतर घ्यायची आहे. पूर्ण 5 दिवस घ्या, मध्ये बंद करू नका.',
        reminderScript:
          'अँटिबायोटिकच्या गोळीची वेळ झाली. जेवणानंतर एक मोठी पांढरी गोळी घ्या.',
        confirmScript:
          'धन्यवाद, तुमच्या अँटिबायोटिकच्या औषधाची नोंद केली.',
        snoozeScript:
          'ठीक आहे, 15 मिनिटांनी पुन्हा आठवण करतो. आधी जेवण करा.',
      },
      ta: {
        name: 'ஆக்மெண்டின் 625 (பெரிய வெள்ளை மாத்திரை)',
        condition: 'தொற்று (ஆண்டிபயாட்டிக்)',
        dosageScript:
          'இந்த பெரிய வெள்ளை மாத்திரையை தினமும் இரண்டு வேளை — காலையும் இரவும், சாப்பிட்ட பிறகு எடுக்க வேண்டும். முழு 5 நாட்களும் எடுங்கள், இடையில் நிறுத்தாதீர்கள்.',
        reminderScript:
          'ஆண்டிபயாட்டிக் மாத்திரை நேரம் ஆகிவிட்டது. சாப்பிட்ட பிறகு ஒரு பெரிய வெள்ளை மாத்திரை எடுங்கள்.',
        confirmScript:
          'நன்றி, உங்கள் ஆண்டிபயாட்டிக் மருந்து பதிவு செய்யப்பட்டது.',
        snoozeScript:
          'சரி, 15 நிமிடத்தில் மீண்டும் நினைவூட்டுவேன். முதலில் சாப்பிடுங்கள்.',
      },
      en: {
        name: 'Augmentin 625 Duo (Large White Caplet)',
        condition: 'Infection (Antibiotic)',
        dosageScript:
          'Take this large white caplet twice a day — morning and night, after food. Complete the full 5-day course. Do not stop in between.',
        reminderScript:
          'It is time for your antibiotic tablet. Please take one large white tablet after your meal.',
        confirmScript:
          'Thank you, your antibiotic dose has been noted.',
        snoozeScript:
          'Okay, I will remind you again in 15 minutes. Please have your meal first.',
      },
    },
  },
];
