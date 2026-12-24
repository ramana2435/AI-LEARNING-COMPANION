/**
 * Demo CS Curriculum Data
 * Priority 2: PS-040 Hackathon Implementation
 * 
 * ⚠️ NOTE: This is DEMO data for demonstration purposes only.
 * It is NOT an official curriculum and should not be treated as such.
 */

import type { Subject, CurriculumUnit, CurriculumTopic, GlossaryTerm } from '@/types/curriculum';
import { curriculumManager } from '../curriculumManager';

// Subject ID - will be generated but we need to reference it
let csSubjectId = '';
let dataStructuresUnitId = '';
let algorithmsUnitId = '';
let osUnitId = '';

export async function seedDemoCSCurriculum(): Promise<{
  success: boolean;
  message: string;
  data?: {
    subjectId: string;
    unitIds: string[];
    topicIds: string[];
    glossaryTermIds: string[];
  };
}> {
  try {
    console.log('🌱 Seeding demo CS curriculum...');

    // Check if already seeded
    const existingSubjects = await curriculumManager.getAllSubjects();
    const csExists = existingSubjects.find(s => s.code === 'CS' && s.isDemo);
    
    if (csExists) {
      console.log('✅ Demo CS curriculum already exists');
      return {
        success: true,
        message: 'Demo CS curriculum already exists',
        data: {
          subjectId: csExists.id,
          unitIds: [],
          topicIds: [],
          glossaryTermIds: []
        }
      };
    }

    // 1. Create Subject
    const subjectResult = await curriculumManager.createSubject({
      name: 'Computer Science',
      code: 'CS',
      description: 'Fundamentals of Computer Science and Programming',
      isDemo: true
    });

    if (!subjectResult.success || !subjectResult.data) {
      throw new Error('Failed to create CS subject');
    }

    csSubjectId = subjectResult.data.id;
    console.log('✅ Created CS subject:', csSubjectId);

    // 2. Create Units
    const units = [
      {
        name: 'Data Structures',
        description: 'Fundamental data organization and storage concepts',
        subjectId: csSubjectId,
        order: 1,
        isDemo: true
      },
      {
        name: 'Algorithms',
        description: 'Algorithm design, analysis, and optimization',
        subjectId: csSubjectId,
        order: 2,
        isDemo: true
      },
      {
        name: 'Operating Systems',
        description: 'OS concepts, processes, and resource management',
        subjectId: csSubjectId,
        order: 3,
        isDemo: true
      }
    ];

    const unitResults = await curriculumManager.bulkCreateUnits(units);
    console.log(`✅ Created ${unitResults.successCount} units`);

    // Get created unit IDs
    const createdUnits = await curriculumManager.getUnitsBySubject(csSubjectId);
    dataStructuresUnitId = createdUnits.find(u => u.name === 'Data Structures')!.id;
    algorithmsUnitId = createdUnits.find(u => u.name === 'Algorithms')!.id;
    osUnitId = createdUnits.find(u => u.name === 'Operating Systems')!.id;

    // 3. Create Topics
    const topics = [
      // Data Structures topics
      {
        name: 'Arrays and Linked Lists',
        description: 'Sequential data structures: static arrays vs dynamic linked lists',
        unitId: dataStructuresUnitId,
        subjectId: csSubjectId,
        objectives: [
          {
            id: 'obj_1',
            description: 'Understand array memory layout and time complexity',
            level: 'beginner' as const,
            order: 1
          },
          {
            id: 'obj_2',
            description: 'Implement singly and doubly linked lists',
            level: 'intermediate' as const,
            order: 2
          },
          {
            id: 'obj_3',
            description: 'Compare trade-offs between arrays and linked lists',
            level: 'advanced' as const,
            order: 3
          }
        ],
        estimatedHours: 4,
        prerequisites: [],
        tags: ['data-structures', 'arrays', 'linked-lists', 'fundamentals'],
        isDemo: true
      },
      {
        name: 'Stacks and Queues',
        description: 'LIFO and FIFO data structures with applications',
        unitId: dataStructuresUnitId,
        subjectId: csSubjectId,
        objectives: [
          {
            id: 'obj_4',
            description: 'Implement stack operations: push, pop, peek',
            level: 'beginner' as const,
            order: 1
          },
          {
            id: 'obj_5',
            description: 'Implement queue operations: enqueue, dequeue',
            level: 'beginner' as const,
            order: 2
          },
          {
            id: 'obj_6',
            description: 'Apply stacks to expression evaluation and backtracking',
            level: 'intermediate' as const,
            order: 3
          }
        ],
        estimatedHours: 3,
        prerequisites: [],
        tags: ['data-structures', 'stack', 'queue', 'LIFO', 'FIFO'],
        isDemo: true
      },
      {
        name: 'Binary Search Trees',
        description: 'Tree-based data structure for efficient searching',
        unitId: dataStructuresUnitId,
        subjectId: csSubjectId,
        objectives: [
          {
            id: 'obj_7',
            description: 'Understand BST properties and invariants',
            level: 'intermediate' as const,
            order: 1
          },
          {
            id: 'obj_8',
            description: 'Implement BST insertion, deletion, and search',
            level: 'intermediate' as const,
            order: 2
          },
          {
            id: 'obj_9',
            description: 'Analyze BST time complexity in best and worst cases',
            level: 'advanced' as const,
            order: 3
          }
        ],
        estimatedHours: 5,
        prerequisites: [],
        tags: ['data-structures', 'trees', 'BST', 'search'],
        isDemo: true
      },
      // Algorithms topics
      {
        name: 'Binary Search',
        description: 'Divide-and-conquer search algorithm for sorted arrays',
        unitId: algorithmsUnitId,
        subjectId: csSubjectId,
        objectives: [
          {
            id: 'obj_10',
            description: 'Understand binary search preconditions (sorted array)',
            level: 'beginner' as const,
            order: 1
          },
          {
            id: 'obj_11',
            description: 'Implement iterative and recursive binary search',
            level: 'intermediate' as const,
            order: 2
          },
          {
            id: 'obj_12',
            description: 'Analyze O(log n) time complexity derivation',
            level: 'advanced' as const,
            order: 3
          }
        ],
        estimatedHours: 3,
        prerequisites: [],
        tags: ['algorithms', 'search', 'divide-and-conquer', 'binary-search'],
        isDemo: true
      },
      {
        name: 'Sorting Algorithms',
        description: 'Comparison-based and non-comparison sorting methods',
        unitId: algorithmsUnitId,
        subjectId: csSubjectId,
        objectives: [
          {
            id: 'obj_13',
            description: 'Implement bubble sort, insertion sort, selection sort',
            level: 'beginner' as const,
            order: 1
          },
          {
            id: 'obj_14',
            description: 'Implement merge sort and quick sort',
            level: 'intermediate' as const,
            order: 2
          },
          {
            id: 'obj_15',
            description: 'Compare time/space complexity of different sorting algorithms',
            level: 'advanced' as const,
            order: 3
          }
        ],
        estimatedHours: 6,
        prerequisites: [],
        tags: ['algorithms', 'sorting', 'complexity', 'quicksort', 'mergesort'],
        isDemo: true
      },
      {
        name: 'Dynamic Programming',
        description: 'Optimization technique using memoization and tabulation',
        unitId: algorithmsUnitId,
        subjectId: csSubjectId,
        objectives: [
          {
            id: 'obj_16',
            description: 'Identify problems with overlapping subproblems',
            level: 'intermediate' as const,
            order: 1
          },
          {
            id: 'obj_17',
            description: 'Apply memoization (top-down) approach',
            level: 'intermediate' as const,
            order: 2
          },
          {
            id: 'obj_18',
            description: 'Apply tabulation (bottom-up) approach',
            level: 'advanced' as const,
            order: 3
          }
        ],
        estimatedHours: 8,
        prerequisites: [],
        tags: ['algorithms', 'dynamic-programming', 'optimization', 'memoization'],
        isDemo: true
      },
      // OS topics
      {
        name: 'Process Management',
        description: 'Process lifecycle, scheduling, and synchronization',
        unitId: osUnitId,
        subjectId: csSubjectId,
        objectives: [
          {
            id: 'obj_19',
            description: 'Understand process states and transitions',
            level: 'beginner' as const,
            order: 1
          },
          {
            id: 'obj_20',
            description: 'Explain CPU scheduling algorithms (FCFS, SJF, Round Robin)',
            level: 'intermediate' as const,
            order: 2
          },
          {
            id: 'obj_21',
            description: 'Solve synchronization problems using semaphores and monitors',
            level: 'advanced' as const,
            order: 3
          }
        ],
        estimatedHours: 7,
        prerequisites: [],
        tags: ['operating-systems', 'processes', 'scheduling', 'synchronization'],
        isDemo: true
      },
      {
        name: 'Memory Management',
        description: 'Virtual memory, paging, and segmentation',
        unitId: osUnitId,
        subjectId: csSubjectId,
        objectives: [
          {
            id: 'obj_22',
            description: 'Understand logical vs physical address spaces',
            level: 'intermediate' as const,
            order: 1
          },
          {
            id: 'obj_23',
            description: 'Explain paging and page replacement algorithms',
            level: 'intermediate' as const,
            order: 2
          },
          {
            id: 'obj_24',
            description: 'Analyze thrashing and working set model',
            level: 'advanced' as const,
            order: 3
          }
        ],
        estimatedHours: 6,
        prerequisites: [],
        tags: ['operating-systems', 'memory', 'paging', 'virtual-memory'],
        isDemo: true
      }
    ];

    const topicResults = await curriculumManager.bulkCreateTopics(topics);
    console.log(`✅ Created ${topicResults.successCount} topics`);

    // Get created topic IDs
    const createdTopics = await curriculumManager.getTopicsBySubject(csSubjectId);
    const topicMap = new Map(createdTopics.map(t => [t.name, t.id]));

    // 4. Create Glossary Terms
    const glossaryTerms: Omit<GlossaryTerm, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        term: 'Array',
        definition: 'A contiguous block of memory that stores elements of the same type, accessible via indices',
        subjectId: csSubjectId,
        topicIds: [topicMap.get('Arrays and Linked Lists')!],
        translations: {
          telugu: 'అర్రే',
          hindi: 'एरे',
          tamil: 'வரிசை',
          kannada: 'ಅರೇ',
          malayalam: 'അറേ'
        },
        definitionTranslations: {
          telugu: 'ఒకే రకం యొక్క మూలకాలను నిల్వచేసే మెమరీ యొక్క నిరంతర బ్లాక్, సూచికల ద్వారా ప్రాప్యత చేయవచ్చు',
          hindi: 'मेमोरी का एक सन्निहित ब्लॉक जो एक ही प्रकार के तत्वों को संग्रहीत करता है, सूचकांकों के माध्यम से पहुंच योग्य',
          tamil: 'ஒரே வகையான உறுப்புகளை சேமிக்கும் நினைவகத்தின் தொடர்ச்சியான தொகுதி, குறியீடுகள் வழியாக அணுகக்கூடியது',
          kannada: 'ಒಂದೇ ರೀತಿಯ ಅಂಶಗಳನ್ನು ಸಂಗ್ರಹಿಸುವ ಮೆಮೊರಿಯ ನಿರಂತರ ಬ್ಲಾಕ್, ಸೂಚ್ಯಂಕಗಳ ಮೂಲಕ ಪ್ರವೇಶಿಸಬಹುದು',
          malayalam: 'ഒരേ തരത്തിലുള്ള ഘടകങ്ങൾ സംഭരിക്കുന്ന മെമ്മറിയുടെ തുടർച്ചയായ ബ്ലോക്ക്, സൂചികകൾ വഴി ആക്സസ് ചെയ്യാവുന്നത്'
        },
        preservationNote: 'Technical term - preserve in English',
        examples: ['int[] numbers = {1, 2, 3, 4, 5};', 'Array indexing: arr[0]'],
        relatedTerms: [],
        isDemo: true
      },
      {
        term: 'Time Complexity',
        definition: 'Computational complexity describing the amount of time an algorithm takes relative to input size',
        subjectId: csSubjectId,
        topicIds: [topicMap.get('Binary Search')!, topicMap.get('Sorting Algorithms')!],
        translations: {
          telugu: 'టైమ్ కాంప్లెక్సిటీ',
          hindi: 'टाइम कॉम्प्लेक्सिटी',
          tamil: 'நேர சிக்கலானது',
          kannada: 'ಟೈಮ್ ಕಾಂಪ್ಲೆಕ್ಸಿಟಿ',
          malayalam: 'ടൈം കോംപ്ലെക്സിറ്റി'
        },
        definitionTranslations: {
          telugu: 'ఇన్‌పుట్ పరిమాణానికి సంబంధించి అల్గోరిథం తీసుకునే సమయాన్ని వివరించే గణన సంక్లిష్టత',
          hindi: 'कम्प्यूटेशनल जटिलता जो इनपुट आकार के सापेक्ष एल्गोरिथ्म द्वारा लिए गए समय का वर्णन करती है',
          tamil: 'உள்ளீட்டு அளவுக்கு ஒப்பான ஒரு அல்காரிதம் எடுக்கும் நேரத்தை விவரிக்கும் கணக்கீட்டு சிக்கலானது',
          kannada: 'ಇನ್‌ಪುಟ್ ಗಾತ್ರಕ್ಕೆ ಸಂಬಂಧಿಸಿದಂತೆ ಅಲ್ಗಾರಿದಮ್ ತೆಗೆದುಕೊಳ್ಳುವ ಸಮಯವನ್ನು ವಿವರಿಸುವ ಗಣನೀಯ ಸಂಕೀರ್ಣತೆ',
          malayalam: 'ഇൻപുട്ട് വലുപ്പവുമായി ബന്ധപ്പെട്ട് ഒരു അൽഗോരിതം എടുക്കുന്ന സമയം വിവരിക്കുന്ന കമ്പ്യൂട്ടേഷണൽ സങ്കീർണ്ണത'
        },
        preservationNote: 'Technical term - preserve in English',
        examples: ['O(1) - constant time', 'O(log n) - logarithmic time', 'O(n) - linear time', 'O(n²) - quadratic time'],
        relatedTerms: [],
        isDemo: true
      },
      {
        term: 'Big O Notation',
        definition: 'Mathematical notation describing the upper bound of an algorithm\'s growth rate',
        subjectId: csSubjectId,
        topicIds: [topicMap.get('Binary Search')!, topicMap.get('Sorting Algorithms')!, topicMap.get('Binary Search Trees')!],
        translations: {
          telugu: 'బిగ్ ఓ నోటేషన్',
          hindi: 'बिग ओ नोटेशन',
          tamil: 'பிக் ஓ குறியீடு',
          kannada: 'ಬಿಗ್ ಓ ನೊಟೇಶನ್',
          malayalam: 'ബിഗ് ഓ നൊട്ടേഷൻ'
        },
        definitionTranslations: {
          telugu: 'అల్గోరిథం యొక్క వృద్ధి రేటు యొక్క ఎగువ హద్దును వివరించే గణిత సంజ్ఞామానం',
          hindi: 'एल्गोरिथ्म की वृद्धि दर की ऊपरी सीमा का वर्णन करने वाला गणितीय संकेतन',
          tamil: 'அல்காரிதத்தின் வளர்ச்சி விகிதத்தின் மேல் எல்லையை விவரிக்கும் கணித குறியீடு',
          kannada: 'ಅಲ್ಗಾರಿದಮ್‌ನ ಬೆಳವಣಿಗೆ ದರದ ಮೇಲಿನ ಮಿತಿಯನ್ನು ವಿವರಿಸುವ ಗಣಿತ ಸಂಕೇತ',
          malayalam: 'അൽഗോരിതത്തിന്റെ വളർച്ചാ നിരക്കിന്റെ ഉയർന്ന പരിധി വിവരിക്കുന്ന ഗണിതശാസ്ത്ര നൊട്ടേഷൻ'
        },
        preservationNote: 'Standard mathematical notation - always preserve',
        examples: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'],
        relatedTerms: [],
        isDemo: true
      },
      {
        term: 'Binary Search Tree (BST)',
        definition: 'A tree data structure where each node has at most two children and left child < parent < right child',
        subjectId: csSubjectId,
        topicIds: [topicMap.get('Binary Search Trees')!],
        translations: {
          telugu: 'బైనరీ సెర్చ్ ట్రీ (BST)',
          hindi: 'बाइनरी सर्च ट्री (BST)',
          tamil: 'பைனரி தேடல் மரம் (BST)',
          kannada: 'ಬೈನರಿ ಸರ್ಚ್ ಟ್ರೀ (BST)',
          malayalam: 'ബൈനറി സെർച്ച് ട്രീ (BST)'
        },
        definitionTranslations: {
          telugu: 'ప్రతి నోడ్ గరిష్టంగా రెండు చైల్డ్‌లను కలిగి ఉండే మరియు ఎడమ చైల్డ్ < పేరెంట్ < కుడి చైల్డ్ అనే ట్రీ డేటా స్ట్రక్చర్',
          hindi: 'एक ट्री डेटा संरचना जहां प्रत्येक नोड में अधिकतम दो बच्चे होते हैं और बाएं बच्चा < पेरेंट < दाएं बच्चा',
          tamil: 'ஒவ்வொரு முனையும் அதிகபட்சம் இரண்டு குழந்தைகளைக் கொண்ட மரம் தரவு அமைப்பு மற்றும் இடது குழந்தை < பெற்றோர் < வலது குழந்தை',
          kannada: 'ಪ್ರತಿ ನೋಡ್ ಗರಿಷ್ಠ ಎರಡು ಮಕ್ಕಳನ್ನು ಹೊಂದಿರುವ ಮರದ ಡೇಟಾ ರಚನೆ ಮತ್ತು ಎಡ ಮಗು < ಪೋಷಕ < ಬಲ ಮಗು',
          malayalam: 'ഓരോ നോഡിനും പരമാവധി രണ്ട് കുട്ടികൾ ഉള്ളതും ഇടത് കുട്ടി < രക്ഷിതാവ് < വലത് കുട്ടി എന്നതുമായ വൃക്ഷ ഡാറ്റ ഘടന'
        },
        preservationNote: 'Acronym BST must be preserved',
        examples: ['BST insertion: O(log n) average', 'BST search: O(log n) average'],
        relatedTerms: [],
        isDemo: true
      },
      {
        term: 'Stack',
        definition: 'Last-In-First-Out (LIFO) data structure with push and pop operations',
        subjectId: csSubjectId,
        topicIds: [topicMap.get('Stacks and Queues')!],
        translations: {
          telugu: 'స్టాక్',
          hindi: 'स्टैक',
          tamil: 'அடுக்கு',
          kannada: 'ಸ್ಟಾಕ್',
          malayalam: 'സ്റ്റാക്ക്'
        },
        definitionTranslations: {
          telugu: 'పుష్ మరియు పాప్ ఆపరేషన్లతో లాస్ట్-ఇన్-ఫస్ట్-అవుట్ (LIFO) డేటా స్ట్రక్చర్',
          hindi: 'पुश और पॉप ऑपरेशंस के साथ लास्ट-इन-फर्स्ट-आउट (LIFO) डेटा संरचना',
          tamil: 'புஷ் மற்றும் பாப் செயல்பாடுகளுடன் கடைசி-உள்ளே-முதல்-வெளியே (LIFO) தரவு அமைப்பு',
          kannada: 'ಪುಶ್ ಮತ್ತು ಪಾಪ್ ಕಾರ್ಯಾಚರಣೆಗಳೊಂದಿಗೆ ಕೊನೆಯ-ಒಳಗೆ-ಮೊದಲ-ಹೊರಗೆ (LIFO) ಡೇಟಾ ರಚನೆ',
          malayalam: 'പുഷ്, പോപ് ഓപ്പറേഷനുകളുള്ള അവസാനം-അകത്തേക്ക്-ആദ്യം-പുറത്തേക്ക് (LIFO) ഡാറ്റ ഘടന'
        },
        preservationNote: 'Technical term, LIFO acronym must be preserved',
        examples: ['stack.push(5)', 'stack.pop()', 'Expression evaluation using stack'],
        relatedTerms: [],
        isDemo: true
      },
      {
        term: 'Queue',
        definition: 'First-In-First-Out (FIFO) data structure with enqueue and dequeue operations',
        subjectId: csSubjectId,
        topicIds: [topicMap.get('Stacks and Queues')!],
        translations: {
          telugu: 'క్యూ',
          hindi: 'क्यू',
          tamil: 'வரிசை',
          kannada: 'ಕ್ಯೂ',
          malayalam: 'ക്യൂ'
        },
        definitionTranslations: {
          telugu: 'ఎంక్యూ మరియు డీక్యూ ఆపరేషన్లతో ఫస్ట్-ఇన్-ఫస్ట్-అవుట్ (FIFO) డేటా స్ట్రక్చర్',
          hindi: 'एनक्यू और डीक्यू ऑपरेशंस के साथ फर्स्ट-इन-फर्स्ट-आउट (FIFO) डेटा संरचना',
          tamil: 'என்க்யூ மற்றும் டீக்யூ செயல்பாடுகளுடன் முதல்-உள்ளே-முதல்-வெளியே (FIFO) தரவு அமைப்பு',
          kannada: 'ಎನ್‌ಕ್ಯೂ ಮತ್ತು ಡೀಕ್ಯೂ ಕಾರ್ಯಾಚರಣೆಗಳೊಂದಿಗೆ ಮೊದಲ-ಒಳಗೆ-ಮೊದಲ-ಹೊರಗೆ (FIFO) ಡೇಟಾ ರಚನೆ',
          malayalam: 'എൻക്യൂ, ഡീക്യൂ ഓപ്പറേഷനുകളുള്ള ആദ്യം-അകത്തേക്ക്-ആദ്യം-പുറത്തേക്ക് (FIFO) ഡാറ്റ ഘടന'
        },
        preservationNote: 'Technical term, FIFO acronym must be preserved',
        examples: ['queue.enqueue(10)', 'queue.dequeue()', 'BFS uses queue'],
        relatedTerms: [],
        isDemo: true
      },
      {
        term: 'Process',
        definition: 'An instance of a program in execution with its own memory space and resources',
        subjectId: csSubjectId,
        topicIds: [topicMap.get('Process Management')!],
        translations: {
          telugu: 'ప్రాసెస్',
          hindi: 'प्रोसेस',
          tamil: 'செயல்முறை',
          kannada: 'ಪ್ರಕ್ರಿಯೆ',
          malayalam: 'പ്രോസസ്സ്'
        },
        definitionTranslations: {
          telugu: 'దాని స్వంత మెమరీ స్పేస్ మరియు వనరులతో అమలులో ఉన్న ప్రోగ్రామ్ యొక్క ఒక ఉదాహరణ',
          hindi: 'अपने स्वयं की मेमोरी स्पेस और संसाधनों के साथ निष्पादन में एक प्रोग्राम का एक उदाहरण',
          tamil: 'அதன் சொந்த நினைவக இடம் மற்றும் வளங்களுடன் செயல்படுத்தலில் உள்ள நிரலின் ஒரு நிகழ்வு',
          kannada: 'ತನ್ನದೇ ಆದ ಮೆಮೊರಿ ಸ್ಪೇಸ್ ಮತ್ತು ಸಂಪನ್ಮೂಲಗಳೊಂದಿಗೆ ಕಾರ್ಯಗತಗೊಳ್ಳುವ ಕಾರ್ಯಕ್ರಮದ ಒಂದು ನಿದರ್ಶನ',
          malayalam: 'സ്വന്തം മെമ്മറി സ്പേസും വിഭവങ്ങളുമുള്ള എക്സിക്യൂഷനിലുള്ള പ്രോഗ്രാമിന്റെ ഒരു ഉദാഹരണം'
        },
        preservationNote: 'Technical OS term - preserve in English',
        examples: ['Process states: New, Ready, Running, Waiting, Terminated', 'Process Control Block (PCB)'],
        relatedTerms: [],
        isDemo: true
      },
      {
        term: 'Virtual Memory',
        definition: 'Memory management technique providing an abstraction of physical memory using disk storage',
        subjectId: csSubjectId,
        topicIds: [topicMap.get('Memory Management')!],
        translations: {
          telugu: 'వర్చువల్ మెమరీ',
          hindi: 'वर्चुअल मेमोरी',
          tamil: 'மெய்நிகர் நினைவகம்',
          kannada: 'ವರ್ಚುಅಲ್ ಮೆಮೊರಿ',
          malayalam: 'വിർച്വൽ മെമ്മറി'
        },
        definitionTranslations: {
          telugu: 'డిస్క్ స్టోరేజ్‌ను ఉపయోగించి ఫిజికల్ మెమరీ యొక్క అబ్స్ట్రాక్షన్‌ను అందించే మెమరీ మేనేజ్‌మెంట్ టెక్నిక్',
          hindi: 'डिस्क स्टोरेज का उपयोग करके भौतिक मेमोरी का अमूर्तीकरण प्रदान करने वाली मेमोरी प्रबंधन तकनीक',
          tamil: 'வட்டு சேமிப்பகத்தைப் பயன்படுத்தி இயற்பியல் நினைவகத்தின் சுருக்கத்தை வழங்கும் நினைவக மேலாண்மை நுட்பம்',
          kannada: 'ಡಿಸ್ಕ್ ಸಂಗ್ರಹಣೆಯನ್ನು ಬಳಸಿಕೊಂಡು ಭೌತಿಕ ಮೆಮೊರಿಯ ಅಮೂರ್ತತೆಯನ್ನು ಒದಗಿಸುವ ಮೆಮೊರಿ ನಿರ್ವಹಣೆ ತಂತ್ರ',
          malayalam: 'ഡിസ്ക് സംഭരണം ഉപയോഗിച്ച് ഫിസിക്കൽ മെമ്മറിയുടെ ആബ്സ്ട്രാക്ഷൻ നൽകുന്ന മെമ്മറി മാനേജ്മെന്റ് സാങ്കേതികത'
        },
        preservationNote: 'Technical term - preserve in English',
        examples: ['Paging', 'Segmentation', 'Page replacement algorithms'],
        relatedTerms: [],
        isDemo: true
      }
    ];

    const glossaryResults = await curriculumManager.bulkCreateGlossaryTerms(glossaryTerms);
    console.log(`✅ Created ${glossaryResults.successCount} glossary terms`);

    // Get all created IDs
    const allGlossary = await curriculumManager.getGlossaryTermsBySubject(csSubjectId);

    console.log('✅ Demo CS curriculum seeding complete!');

    return {
      success: true,
      message: 'Demo CS curriculum seeded successfully',
      data: {
        subjectId: csSubjectId,
        unitIds: createdUnits.map(u => u.id),
        topicIds: createdTopics.map(t => t.id),
        glossaryTermIds: allGlossary.map(g => g.id)
      }
    };
  } catch (error) {
    console.error('❌ Failed to seed demo CS curriculum:', error);
    return {
      success: false,
      message: `Failed to seed demo CS curriculum: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
}

// Check if demo data exists
export async function hasDemoData(): Promise<boolean> {
  const subjects = await curriculumManager.getAllSubjects();
  return subjects.some(s => s.code === 'CS' && s.isDemo);
}
