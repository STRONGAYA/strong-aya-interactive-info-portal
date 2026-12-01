// STRONG-AYA Info Portal — the English text that the scripts generate (glossary, help, the dialogs,
// the figure and table, the beatcancer.eu block, the national website card, the language dialog).
// English is the source: scripts/translate_site.py translates this file into web/i18n/<lang>.js with
// DeepL, so everything after the "=" must be strict JSON (double quotes, no comments, no trailing
// commas). portal.js and visualisation.js read the text with t('group.key', { name: value }):
// {name} placeholders are filled in, and an entry with "one"/"other" forms is picked by the number
// in {count} (Intl.PluralRules; reviewers add the forms their language needs, e.g. "few", "many").
window.AYA_STRINGS = {
  "language": {
    "title": "Language",
    "intro": "Choose the language of the portal. The pages in other languages are translations of the English pages.",
    "current": "current language",
    "statusSource": "original",
    "statusMachine": "translated automatically, not yet checked by a person",
    "statusReviewed": "translated and checked by a person",
    "statusBrowser": "translated by your browser",
    "noticeMachine": "This page was translated automatically with DeepL and has not yet been checked by a person. If in doubt, the English version applies.",
    "noticeReviewed": "This page was translated with DeepL and checked by {reviewer} in {month}. If in doubt, the English version applies.",
    "noticeBrowser": "This page is translated by your browser. The translation is automatic and may contain mistakes. If in doubt, the English version applies.",
    "noticeEnglish": "English version",
    "browserTitle": "Not in your language?",
    "browserIntro": "Your browser can translate this page on your device. The translation is automatic and may contain mistakes; the portal itself does not send or receive anything for it.",
    "browserSelect": "Translate into",
    "browserButton": "Translate with your browser",
    "browserOriginal": "Show the English version",
    "browserDownloading": "Your browser is downloading the language ({percent}%)…",
    "browserTranslating": "Translating…",
    "browserDone": "Translated.",
    "browserFailed": "Your browser could not translate this page.",
    "browserUnavailable": "Your browser cannot translate into this language.",
    "browserHelp": "Your browser may be able to translate this page itself: look for a translate option in the address bar, or in the menu that opens with a right click on the page. The translation is then made by your browser, not by the portal."
  },
  "readAloud": {
    "title": "Read aloud",
    "audioIdle": "Audio: read this page aloud",
    "audioVoice": "Audio: read this page aloud with the voice {voice}",
    "audioPause": "Audio: pause reading",
    "audioResume": "Audio: continue reading",
    "play": "Play",
    "pause": "Pause",
    "resume": "Resume",
    "stop": "Stop",
    "previous": "Previous paragraph",
    "next": "Next paragraph",
    "speed": "Speed",
    "speedSlow": "Slower (0.8×)",
    "speedNormal": "Normal",
    "speedFast": "Faster (1.25×)",
    "speedFaster": "Fastest (1.5×)",
    "statusReading": "Reading {current} of {total}",
    "statusPaused": "Paused",
    "statusDone": "Finished reading",
    "statusNothing": "There is nothing to read on this page.",
    "waitTranslation": "Waiting for your browser to finish translating the page…",
    "onlineVoiceTitle": "Only an online voice is available",
    "onlineVoiceIntro": "Your browser can read this page with the voice \"{voice}\", but that voice is provided over the internet by {maker}: the text of this page is sent to {maker} to be turned into speech. The portal itself sends nothing. A voice installed on your device avoids this.",
    "onlineVoiceContinue": "Read with the online voice",
    "noVoiceTitle": "No voice for {language}",
    "noVoiceIntro": "Your browser has no voice installed for {language}, so this page cannot be read aloud here. You can add a voice to your device, or use your browser's own read-aloud feature.",
    "unsupportedIntro": "Your browser cannot read pages aloud through this button. You can use your browser's or your device's own read-aloud feature.",
    "helpChromeAndroid": "Chrome on Android: open the ⋮ menu and choose \"Listen to this page\" (the page is then sent to Google). To add a voice: Settings › Accessibility › Text-to-speech output › Install voice data.",
    "helpChromeDesktop": "Chrome: right-click the page, choose \"Open in reading mode\", then the Play button in the side panel.",
    "helpEdge": "Edge: right-click the page and choose \"Read aloud\", or press Ctrl+Shift+U.",
    "helpFirefox": "Firefox: open Reader View (the icon in the address bar) and choose the headphones button. On Linux, Firefox needs the speech-dispatcher package and a voice such as espeak-ng.",
    "helpSafariIos": "Safari on iPhone or iPad: tap the page menu (ᴬᴬ) and choose \"Listen to Page\", or turn on Speak Screen under Settings › Accessibility › Spoken Content and swipe down with two fingers.",
    "helpMacos": "macOS: System Settings › Accessibility › Spoken Content › System voice › Manage voices to add a voice, then select text and press the Speak Selection shortcut.",
    "helpWindows": "Windows: Settings › Time & language › Speech › Manage voices › Add voices to install a voice for your language.",
    "failed": "Reading stopped because of an error in your browser. Press Play to try again."
  },
  "size": {
    "title": "Text size",
    "intro": "Choose how large the text of the portal is shown; the page widens with larger text. The choice is remembered on this device, like the contrast and dark modes.",
    "button": "Text size: {size}",
    "small": "Small",
    "normal": "Normal",
    "large": "Large",
    "larger": "Extra large",
    "percent": "{percent}% of the normal size"
  },
  "ui": {
    "close": "Close",
    "cancel": "Cancel",
    "apply": "Apply",
    "all": "All",
    "comingSoon": "Coming soon",
    "opensInNewTab": "(opens in a new tab)",
    "opensInNewTabFrom": "({site}, opens in a new tab)",
    "offsiteNote": "This link does not work in this test version. You can visit strongaya.eu yourself, but from there you cannot get back to this test portal.",
    "glossaryTitle": "Glossary",
    "glossaryIntro": "What the words on this page mean.",
    "glossaryTermHint": "Opens its explanation in the Glossary",
    "helpTitle": "Help",
    "helpIntro": "How to use this page.",
    "viewButton": "View: {view}",
    "viewSelection": "View Selection",
    "viewSelectionHint": "Click to select visualisation type",
    "viewTitle": "Choose how you want to see this information",
    "viewIntro": "Pick the option that works best for you.",
    "legend": "Legend",
    "iconArray": "Icon array",
    "pieChart": "Pie chart",
    "barChart": "Bar chart",
    "tableCaption": "{subject}: all topics",
    "tableTopic": "Topic",
    "tableGroup": "Group",
    "tableOutOf100": "Out of 100 people",
    "tableMeaning": "What it means",
    "tableThisPage": "(this page)",
    "tableNoData": "No data available",
    "loadingTable": "Loading the table…",
    "thisSubject": "This subject",
    "pieTitle": "{title} (n={total})",
    "barTitle": "{title} (Total: {total})",
    "barXAxis": "Group",
    "barYAxis": "Number of people",
    "distribution": "Distribution",
    "numbersByGroup": "Numbers by group",
    "thisTopic": "this topic",
    "selectedFilters": "selected filters"
  },
  "messages": {
    "noData": "No data available.",
    "loadError": "We could not load the data. Please try again later.",
    "chartError": "We could not show the chart. Please reload the page.",
    "needsGroups": "This detailed view needs data with at least 3 groups. This data has {count}.",
    "insufficient": "There is insufficient data for the filter combination <b>{filters}</b> and the outcome <b>{outcome}</b> to display anything.",
    "comeBack": "Please consider coming back later when more data is included.",
    "summary": "{kind} of {total} people. {parts}.",
    "summaryPart": "{count} out of {total}: {description}"
  },
  "views": {
    "iconArraySimple": {
      "name": "Simple icon array",
      "description": "Person icons in two groups — simple and clear"
    },
    "iconArrayComplex": {
      "name": "Complex icon array",
      "description": "Person icons in more groups — more detail"
    },
    "table": {
      "name": "Data table",
      "description": "A table with the numbers of all topics in this subject"
    },
    "pieChart": {
      "name": "Pie chart",
      "description": "A circle chart that shows the share of each group"
    },
    "barChart": {
      "name": "Bar chart",
      "description": "Bars that make the groups easy to compare"
    }
  },
  "subjects": {
    "treatment": "Treatment information",
    "functioning": "Functioning after treatment",
    "mental_health": "Mental health",
    "relationships": "Intimacy and relationships"
  },
  "topics": {
    "chemotherapy": "Chemotherapy",
    "radiotherapy": "Radiotherapy",
    "hormonetherapy": "Hormone therapy",
    "emotional_functioning": "Emotional functioning",
    "physical_functioning": "Physical functioning",
    "role_functioning": "Role functioning",
    "anxiety": "Anxiety",
    "depression": "Depression",
    "worry": "Worry",
    "mental_health_support": "Mental health support",
    "romantic_life": "Romantic life",
    "sex_life": "Sex life",
    "relationships": "Relationships",
    "self_esteem": "Self-esteem"
  },
  "legends": {
    "treatment": {
      "simple": {
        "received": { "label": "Received treatment", "description": "People who receive this treatment" },
        "notReceived": { "label": "Did not receive", "description": "People who do not receive this treatment" }
      },
      "complex": {
        "received": { "label": "Completed treatment", "description": "People who completed the whole treatment" },
        "partial": { "label": "Partial treatment", "description": "People who received a part of the treatment" },
        "planned": { "label": "Planned", "description": "People whose treatment is planned but has not started yet" },
        "notReceived": { "label": "Not received", "description": "People who did not receive the treatment" }
      }
    },
    "functioning": {
      "simple": {
        "declined": { "label": "Declined", "description": "People whose score got worse" },
        "stable": { "label": "Stable or improved", "description": "People whose score stayed about the same or got better" }
      },
      "complex": {
        "significantly_declined": { "label": "Declined a lot", "description": "People whose score got much worse" },
        "declined": { "label": "Declined", "description": "People whose score got worse" },
        "stable": { "label": "Stable", "description": "People whose score stayed about the same" },
        "improved": { "label": "Improved", "description": "People whose score got better" }
      }
    },
    "symptoms": {
      "simple": {
        "present": { "label": "Present", "description": "People who have this symptom" },
        "absent": { "label": "Absent", "description": "People who do not have this symptom" }
      },
      "complex": {
        "severe": { "label": "Severe", "description": "People with severe symptoms" },
        "moderate": { "label": "Moderate", "description": "People with moderate symptoms" },
        "mild": { "label": "Mild", "description": "People with mild symptoms" },
        "none": { "label": "None", "description": "People without symptoms" }
      }
    },
    "default": {
      "simple": {
        "yes": { "label": "Yes", "description": "Positive/Yes" },
        "no": { "label": "No", "description": "Negative/No" }
      }
    },
    "anxiety": {
      "simple": {
        "signs": { "label": "Signs of anxiety", "description": "People whose HADS answers show signs of anxiety (score 8 or higher)" },
        "noSigns": { "label": "No signs", "description": "People whose HADS answers show no signs of anxiety (score 0 to 7)" }
      },
      "complex": {
        "severe": { "label": "Strong signs", "description": "People with strong signs of anxiety (HADS score 15 to 21)" },
        "moderate": { "label": "Clear signs", "description": "People with clear signs of anxiety (HADS score 11 to 14)" },
        "mild": { "label": "Mild signs", "description": "People with mild signs of anxiety (HADS score 8 to 10)" },
        "none": { "label": "No signs", "description": "People with no signs of anxiety (HADS score 0 to 7)" }
      }
    },
    "depression": {
      "simple": {
        "signs": { "label": "Signs of depression", "description": "People whose HADS answers show signs of depression (score 8 or higher)" },
        "noSigns": { "label": "No signs", "description": "People whose HADS answers show no signs of depression (score 0 to 7)" }
      },
      "complex": {
        "severe": { "label": "Strong signs", "description": "People with strong signs of depression (HADS score 15 to 21)" },
        "moderate": { "label": "Clear signs", "description": "People with clear signs of depression (HADS score 11 to 14)" },
        "mild": { "label": "Mild signs", "description": "People with mild signs of depression (HADS score 8 to 10)" },
        "none": { "label": "No signs", "description": "People with no signs of depression (HADS score 0 to 7)" }
      }
    },
    "worry": {
      "simple": {
        "worryALot": { "label": "Worry a lot", "description": "People who say they worry very much or quite a bit" },
        "worryLittle": { "label": "Worry a little or not", "description": "People who say they worry a little or not at all" }
      },
      "complex": {
        "veryMuch": { "label": "Very much", "description": "People who say they worry very much" },
        "quiteABit": { "label": "Quite a bit", "description": "People who say they worry quite a bit" },
        "aLittle": { "label": "A little", "description": "People who say they worry a little" },
        "notAtAll": { "label": "Not at all", "description": "People who say they do not worry" }
      }
    },
    "mental_health_support": {
      "simple": {
        "received": { "label": "Received support", "description": "People who say they received mental health support" },
        "notReceived": { "label": "No support", "description": "People who say they did not receive mental health support" }
      }
    },
    "romantic_life": {
      "simple": {
        "affectedALot": { "label": "Affected a lot", "description": "People who say their romantic life has been affected quite a bit or very much" },
        "affectedLittle": { "label": "A little or not at all", "description": "People who say their romantic life has been affected a little or not at all" }
      },
      "complex": {
        "veryMuch": { "label": "Very much", "description": "People who say their romantic life has been affected very much" },
        "quiteABit": { "label": "Quite a bit", "description": "People who say their romantic life has been affected quite a bit" },
        "aLittle": { "label": "A little", "description": "People who say their romantic life has been affected a little" },
        "notAtAll": { "label": "Not at all", "description": "People who say their romantic life has not been affected" }
      }
    },
    "sex_life": {
      "simple": {
        "affectedALot": { "label": "Affected a lot", "description": "People who say their sex life has been affected quite a bit or very much" },
        "affectedLittle": { "label": "A little or not at all", "description": "People who say their sex life has been affected a little or not at all" }
      },
      "complex": {
        "veryMuch": { "label": "Very much", "description": "People who say their sex life has been affected very much" },
        "quiteABit": { "label": "Quite a bit", "description": "People who say their sex life has been affected quite a bit" },
        "aLittle": { "label": "A little", "description": "People who say their sex life has been affected a little" },
        "notAtAll": { "label": "Not at all", "description": "People who say their sex life has not been affected" }
      }
    },
    "relationships": {
      "simple": {
        "affectedALot": { "label": "Affected a lot", "description": "People who say their relationships have been affected quite a bit or very much" },
        "affectedLittle": { "label": "A little or not at all", "description": "People who say their relationships have been affected a little or not at all" }
      },
      "complex": {
        "veryMuch": { "label": "Very much", "description": "People who say their relationships have been affected very much" },
        "quiteABit": { "label": "Quite a bit", "description": "People who say their relationships have been affected quite a bit" },
        "aLittle": { "label": "A little", "description": "People who say their relationships have been affected a little" },
        "notAtAll": { "label": "Not at all", "description": "People who say their relationships have not been affected" }
      }
    },
    "self_esteem": {
      "simple": {
        "affectedALot": { "label": "Affected a lot", "description": "People who say their self-esteem has been affected quite a bit or very much" },
        "affectedLittle": { "label": "A little or not at all", "description": "People who say their self-esteem has been affected a little or not at all" }
      },
      "complex": {
        "veryMuch": { "label": "Very much", "description": "People who say their self-esteem has been affected very much" },
        "quiteABit": { "label": "Quite a bit", "description": "People who say their self-esteem has been affected quite a bit" },
        "aLittle": { "label": "A little", "description": "People who say their self-esteem has been affected a little" },
        "notAtAll": { "label": "Not at all", "description": "People who say their self-esteem has not been affected" }
      }
    }
  },
  "glossary": {
    "common": [
      { "term": "AYA", "definition": "Adolescents and Young Adults: people who were between 15 and 39 years old when they were diagnosed with cancer." },
      { "term": "Icon array", "definition": "The figure shown on this page. Each person icon stands for 1 out of 100 people. The coloured icons show how many people this happens to." },
      { "term": "SURVAYA study", "definition": "A Dutch study of about 3300 AYAs who were treated in university medical centres in the Netherlands. The numbers shown here are test numbers based on this study." },
      { "term": "Blood cancers", "definition": "Cancers of the blood, bone marrow or lymphatic system, such as leukaemia and lymphoma." },
      { "term": "Solid tumours", "definition": "Cancers that form a lump in an organ or tissue. Examples at a young age are breast, testicular, ovarian, thyroid, bone and soft tissue cancers." },
      { "term": "Skin cancer", "definition": "Cancers of the skin, such as melanoma." },
      { "term": "Brain and nervous system tumours", "definition": "Tumours of the brain, spinal cord or nerves." }
    ],
    "chemotherapy": [
      { "term": "Chemotherapy", "definition": "Treatment with medicines that kill cancer cells or slow their growth in the whole body. You often get it through a drip (infusion) or as tablets." }
    ],
    "radiotherapy": [
      { "term": "Radiotherapy", "definition": "Treatment that aims strong rays (radiation) at one part of the body to destroy the cancer cells there." }
    ],
    "hormonetherapy": [
      { "term": "Hormone therapy", "definition": "Treatment that blocks or lowers the hormones that some cancers need to grow, for example some breast and prostate cancers." }
    ],
    "emotional_functioning": [
      { "term": "Emotional functioning", "definition": "How someone feels emotionally: for example tense, worried, irritable or down. It is measured with the EORTC QLQ-C30 questionnaire." },
      { "term": "Declined", "definition": "The emotional functioning score is clearly lower (worse) than the value it is compared with." },
      { "term": "Stable", "definition": "The emotional functioning score is about the same as the value it is compared with." },
      { "term": "EORTC QLQ-C30", "definition": "A questionnaire that is used in many countries to measure the quality of life of people with cancer." }
    ],
    "physical_functioning": [
      { "term": "Physical functioning", "definition": "How well someone can do everyday physical activities, such as walking, climbing stairs, carrying shopping or washing themselves. It is measured with the EORTC QLQ-C30 questionnaire." },
      { "term": "Declined", "definition": "The physical functioning score is clearly lower (worse) than the value it is compared with." },
      { "term": "Stable", "definition": "The physical functioning score is about the same as the value it is compared with." },
      { "term": "EORTC QLQ-C30", "definition": "A questionnaire that is used in many countries to measure the quality of life of people with cancer." }
    ],
    "role_functioning": [
      { "term": "Role functioning", "definition": "How well someone can do their daily tasks: work, study, tasks at home and hobbies. It is measured with the EORTC QLQ-C30 questionnaire." },
      { "term": "Declined", "definition": "The role functioning score is clearly lower (worse) than the value it is compared with." },
      { "term": "Stable", "definition": "The role functioning score is about the same as the value it is compared with." },
      { "term": "EORTC QLQ-C30", "definition": "A questionnaire that is used in many countries to measure the quality of life of people with cancer." }
    ],
    "anxiety": [
      { "term": "Anxiety", "definition": "Feeling tense, nervous or afraid. Some anxiety is normal, but strong anxiety can make daily life hard." },
      { "term": "HADS", "definition": "The Hospital Anxiety and Depression Scale: a short list of questions that measures signs of anxiety and depression." },
      { "term": "Signs of anxiety", "definition": "A HADS anxiety score of 8 or higher. It does not mean someone is ill; it means their answers point to anxiety." }
    ],
    "depression": [
      { "term": "Depression", "definition": "Feeling down, sad or empty for a long time, and enjoying things less than before." },
      { "term": "HADS", "definition": "The Hospital Anxiety and Depression Scale: a short list of questions that measures signs of anxiety and depression." },
      { "term": "Signs of depression", "definition": "A HADS depression score of 8 or higher. It does not mean someone is ill; it means their answers point to depression." }
    ],
    "worry": [
      { "term": "Worry", "definition": "Thinking a lot about things that could go wrong, for example about health, work or the future." },
      { "term": "EORTC QLQ-AYA", "definition": "A list of questions made for young people with cancer. It asks about worry and other things that matter at a young age." }
    ],
    "mental_health_support": [
      { "term": "Mental health support", "definition": "Help for your feelings and thoughts, for example from a psychologist, a counsellor or a support group." },
      { "term": "Self-reported", "definition": "People answered the question themselves. The answer was not checked in medical records." }
    ],
    "romantic_life": [
      { "term": "Romantic life", "definition": "Dating, falling in love and being in a relationship with a partner." },
      { "term": "Affected a lot", "definition": "Answering \"quite a bit\" or \"very much\" when asked if cancer has had a bad effect on your romantic life." },
      { "term": "EORTC QLQ-AYA", "definition": "A list of questions made for young people with cancer. It asks about romantic life, sex life, relationships and other things that matter at a young age." }
    ],
    "sex_life": [
      { "term": "Sex life", "definition": "Having sex and being physically close to someone, and how you feel about that." },
      { "term": "Affected a lot", "definition": "Answering \"quite a bit\" or \"very much\" when asked if cancer has had a bad effect on your sex life." },
      { "term": "EORTC QLQ-AYA", "definition": "A list of questions made for young people with cancer. It asks about romantic life, sex life, relationships and other things that matter at a young age." }
    ],
    "relationships": [
      { "term": "Relationships", "definition": "How you get on with other people. The questions ask, for example, about feeling alone, being treated differently and needing help from others." },
      { "term": "Affected a lot", "definition": "Answering these questions with \"quite a bit\" or \"very much\" on average." },
      { "term": "EORTC QLQ-AYA", "definition": "A list of questions made for young people with cancer. It asks about romantic life, sex life, relationships and other things that matter at a young age." }
    ],
    "self_esteem": [
      { "term": "Self-esteem", "definition": "How you see yourself and how you feel about yourself. The questions ask about confidence, feeling in control of your life and changes to how you look." },
      { "term": "Affected a lot", "definition": "Answering these questions with \"quite a bit\" or \"very much\" on average." },
      { "term": "EORTC QLQ-AYA", "definition": "A list of questions made for young people with cancer. It asks about romantic life, sex life, relationships and other things that matter at a young age." }
    ],
    "modules": [
      { "term": "Subject", "definition": "A theme you can explore, such as treatment information or functioning after treatment. Each subject has several topics." },
      { "term": "Treatment information", "definition": "Numbers about how many AYAs receive treatments such as chemotherapy, radiotherapy and hormone therapy." },
      { "term": "Functioning after treatment", "definition": "Numbers about how AYAs are doing after their treatment: emotionally, physically and in their daily tasks." },
      { "term": "Mental health", "definition": "Numbers about how AYAs feel mentally: anxiety, depression, worry and the support they get." },
      { "term": "AYA", "definition": "Adolescents and Young Adults: people who were between 15 and 39 years old when they were diagnosed with cancer." }
    ],
    "own_data": [
  { "term": "Score", "definition": "A number that sums up your answers to a questionnaire." },
  { "term": "Group", "definition": "People in the STRONG AYA data whose scores are in the same range. The portal shows how many out of 100 young people are in each group." },
  { "term": "HADS", "definition": "The Hospital Anxiety and Depression Scale: a short list of questions that measures signs of anxiety and depression." },
  { "term": "EORTC QLQ-C30", "definition": "A questionnaire that is used in many countries to measure the quality of life of people with cancer." },
  { "term": "EORTC QLQ-AYA", "definition": "A list of questions made for young people with cancer. It asks about worry, relationships and other things that matter at a young age." },
  { "term": "HL7 FHIR", "definition": "A standard way to store health data in a file, so that different apps can read it." },
  { "term": "EEHRxF", "definition": "The European electronic health record exchange format: the format Europe is preparing so that people can download and share their own health data. It is not final yet." }
]
  },
  "help": {
    "module": [
      "<b>Return to subjects</b> (top left) brings you back to the list of subjects.",
      "<b>View</b> (to the right of the filters) lets you choose how the data is shown: as person icons, a table with all topics of this subject, a pie chart or a bar chart.",
      "<b>Filters</b>: use <b>Cancer type</b> and <b>Sex</b> to see the numbers for one group only. The other filters are coming soon.",
      "Your choice of <b>View</b> and <b>Filters</b> stays the same when you go to another topic.",
      "The <b>figure</b> shows 100 person icons; each icon stands for 1 out of 100 people. The <b>legend</b> next to it explains what each colour means.",
      "Use the <b>arrow buttons</b> below the figure to go to the topic before or after this one.",
      "<b>Explore all topics</b> opens a list of all topics in this subject.",
      "<b>Glossary</b> explains the words used on this page. A word with a small question mark (<b>?</b>) is in the Glossary too: click it to read what it means. <b>Compare</b> opens the page where you can add your own scores and compare them.",
      "<b>Want to know more, or do you find the information overwhelming?</b> (near the bottom) tells you where to find support. It also shows articles about this topic from beatcancer.eu and, if your country has one, a national website for young people with cancer. They open in a new tab.",
      "<b>Country</b> (in the accessibility bar at the top) sets the country for that national website. The portal guesses it from the settings of your browser. You can choose another country there, or let your browser find it with your location.",
      "<b>Language</b> (in the accessibility bar) shows the languages the portal is available in. If yours is not among them, your browser may be able to translate the page.",
      "<b>Size</b> (in the accessibility bar) makes all text larger; <b>Contrast</b> and <b>Dark</b> change the colours.",
      "<b>Audio</b> (in the accessibility bar) reads the page aloud with a voice of your device; the small bar that appears under the buttons pauses, stops, skips a paragraph and changes the speed. A click on a paragraph while reading starts from there.",
      "The note at the end of the page explains where the numbers come from, and how to contact us."
    ],
    "modules": [
      "<b>Return to profiles</b> (top left) brings you back to the start page.",
      "Click a <b>subject card</b> to explore that subject; grey cards are coming soon.",
      "Use the <b>round arrow buttons</b> (or scroll sideways) to see more subject cards.",
      "<b>Explore all subjects</b> opens a list of all subjects.",
      "The order of the subjects depends on the profile you chose on the start page.",
      "<b>Glossary</b> explains the words used on this page. A word with a small question mark (<b>?</b>) is in the Glossary too: click it to read what it means.",
      "Use the <b>accessibility buttons</b> below the purple banner to turn on contrast or dark mode, to make the text larger (<b>Size</b>) or to have the page read aloud (<b>Audio</b>).",
      "<b>Country</b> (in the accessibility bar) chooses the country for the national website for young people with cancer on the topic pages.",
      "<b>Language</b> (in the accessibility bar) shows the languages the portal is available in."
    ],
    "own_data": [
  "<b>Return to subjects</b> (top left) brings you back to the list of subjects.",
  "<b>Your scores stay with you</b>: everything you fill in stays in this browser tab. It is removed when you close the tab, or after 30 minutes without activity. The portal warns you 2 minutes before.",
  "<b>Download my file</b> saves your scores and details as one file on your device. <b>Open a file</b> reads such a file again on a later visit and adds it to what is in the tab.",
  "<b>Print or save as PDF</b> opens the print window of your browser with a summary you can read or keep.",
  "<b>Remove my data</b> removes everything from this tab straight away.",
  "<b>About you</b> is optional. Your answers set the filters on the topic pages, so you see young people like you.",
  "<b>Add a score</b>: choose a topic and the date, and fill in the score from your questionnaire results. Ask your doctor or nurse if you do not have your score.",
  "<b>Your scores</b> shows a chart and a table for each topic. The coloured bands are the groups of young people in the STRONG AYA data, with how many out of 100 are in each group.",
  "On a <b>topic page</b>, a sentence under the headline tells you which group your latest score falls in. <b>Hide my score</b> takes it away on that page.",
  "<b>Audio</b> only reads your own scores aloud with a voice that is on your device. <b>Glossary</b> explains the words used on this page."
]
  },
  "beatcancer": {
    "from": "From {site}",
    "yarnLogoAlt": "YARN – European Youth Cancer Network",
    "intro": "Articles about this topic, picked automatically from the library of the European Youth Cancer Network (YARN). They open in a new tab.",
    "credit": "Titles, summaries, images and&nbsp;logo: beatcancer.eu (YARN).",
    "rights": "All rights belong to them.",
    "more": "More on beatcancer.eu:",
    "inEnglish": "These articles are in English.",
    "articleCount": { "one": "{count} article", "other": "{count} articles" }
  },
  "national": {
    "button": "Country: {country}",
    "notChosen": "not chosen",
    "outsideEurope": "Outside Europe",
    "countryInProse": { "*": "{name}", "NL": "the Netherlands", "GB": "the United Kingdom" },
    "askCountry": "Is there a website for young people with cancer in your country?",
    "chooseCountry": "Choose your country",
    "changeCountry": "change country",
    "cardNoteSettings": { "one": "A website for young people with cancer in {country}, guessed from the settings of your browser ({change}).", "other": "Websites for young people with cancer in {country}, guessed from the settings of your browser ({change})." },
    "cardNoteChosen": { "one": "A website for young people with cancer in {country} ({change}).", "other": "Websites for young people with cancer in {country} ({change})." },
    "cardNotePosition": { "one": "A website for young people with cancer in {country}, found with your location ({change}).", "other": "Websites for young people with cancer in {country}, found with your location ({change})." },
    "logoCredit": { "one": "Logo: {organisation}.", "other": "Logos: {organisation}." },
    "flagAlt": "Flag of {country}",
    "supportLine": { "one": "In {country}, there is also {site}.", "other": "In {country}, there are also {site}." },
    "listTwo": "{first} and {second}",
    "cardType": "National · {country}",
    "agesRange": "ages {from} to {to}",
    "agesFrom": "ages {from} and over",
    "agesYounger": "for teenagers",
    "agesOlder": "for young adults",
    "communityMap": "Find communities in {country} on the map of",
    "inLanguage": "In {language}",
    "dialogTitle": "Your country",
    "dialogIntro": "The topic pages can show a website for young people with cancer in your country, next to the articles from beatcancer.eu.",
    "countryLabel": "Country",
    "useLocation": "Use my location",
    "privacy": "Your browser asks you first. The portal uses your location only on this device, to find your country, and does not send or store it.",
    "resultChoose": "Choose your country from the list.",
    "resultArticles": "The topic pages show the articles from beatcancer.eu.",
    "resultArticlesPending": "The topic pages will show the articles from beatcancer.eu.",
    "resultNoSite": "There is no national website for {country} that is referenced in this portal yet: the topic pages show the articles from beatcancer.eu.",
    "resultNoSitePending": "There is no national website for {country} that is referenced in this portal yet: the topic pages will show the articles from beatcancer.eu.",
    "resultSite": "The topic pages show {site} next to the articles from beatcancer.eu.",
    "resultSitePending": "The topic pages will show {site} next to the articles from beatcancer.eu.",
    "pressApply": "Press Apply to use this country.",
    "statusSettings": "Guessed from the settings of your browser.",
    "statusPosition": "Found with your location.",
    "notGuessed": "Your country could not be guessed from the settings of your browser.",
    "finding": "Finding your location…",
    "foundOutside": "Your location is outside Europe.",
    "found": "Found with your location: {country}.",
    "denied": "Your browser did not share your location. You can choose your country from the list.",
    "notFound": "Your location could not be found. You can choose your country from the list."
  },
  "ownData": {
  "statusNone": "There are no scores in this tab.",
  "statusCount": { "one": "{count} score in this tab.", "other": "{count} scores in this tab." },
  "statusDetails": "Your details are in this tab.",
  "statusSaved": "Downloaded.",
  "statusUnsaved": "Not downloaded yet.",
  "storageOff": "Your browser does not let the portal keep your scores when you open another page. They stay on this page only.",
  "chooseTopic": "Choose a topic",
  "scoreLabel": "Your score",
  "answerLabel": "Your answer",
  "what": {
    "anxiety": "Your HADS anxiety score: a whole number from 0 to 21.",
    "depression": "Your HADS depression score: a whole number from 0 to 21.",
    "physical_functioning": "Your EORTC QLQ-C30 score for physical functioning: a number from 0 to 100.",
    "role_functioning": "Your EORTC QLQ-C30 score for role functioning: a number from 0 to 100.",
    "emotional_functioning": "Your EORTC QLQ-C30 score for emotional functioning: a number from 0 to 100.",
    "worry": "Your EORTC QLQ-AYA score for worry: a number from 0 to 100.",
    "relationships": "Your EORTC QLQ-AYA score for relationships: a number from 0 to 100.",
    "self_esteem": "Your EORTC QLQ-AYA score for self-esteem: a number from 0 to 100.",
    "romantic_life": "The answer you gave to the EORTC QLQ-AYA question about your romantic life.",
    "sex_life": "The answer you gave to the EORTC QLQ-AYA question about your sex life."
  },
  "direction": {
    "anxiety": "A higher score means more signs of anxiety.",
    "depression": "A higher score means more signs of depression.",
    "physical_functioning": "A higher score means better physical functioning.",
    "role_functioning": "A higher score means that daily tasks go better.",
    "emotional_functioning": "A higher score means that you feel better emotionally.",
    "worry": "A higher score means more worry.",
    "relationships": "A higher score means that your relationships are affected more.",
    "self_esteem": "A higher score means that your self-esteem is affected more.",
    "romantic_life": "Higher in the chart means that your romantic life is affected more.",
    "sex_life": "Higher in the chart means that your sex life is affected more."
  },
  "errors": {
    "topic": "Choose a topic.",
    "date": "Choose a date. It cannot be in the future.",
    "whole": "Fill in a whole number from {min} to {max}.",
    "number": "Fill in a number from {min} to {max}.",
    "answer": "Choose an answer.",
    "full": "There is no room for more scores. Remove a score first."
  },
  "added": "Added: {topic}, {date}.",
  "changed": "Changed: {topic}, {date}. There was already a score for this date.",
  "removed": "Removed: {topic}, {date}.",
  "detailsSaved": "Your details are saved in this tab.",
  "empty": "You have not added any scores yet.",
  "tableCaption": "{topic}: your scores",
  "tableTitle": "Your {topic} over time",
  "tableDate": "Date",
  "tableScore": "Score",
  "tableAnswer": "Answer",
  "tableGroup": "Group",
  "tableRemove": "Remove",
  "removeEntry": "Remove the score of {date}",
  "noGroupYet": "No group yet: this is your first score",
  "topicLink": "Find out more about this and related topics",
  "cardLatest": "Latest score {value} · group {group}",
  "cardLatestAnswer": "Latest answer {value} · group {group}",
  "cardFirst": "Latest score {value} · first score",
  "cardFirstAnswer": "Latest answer {value} · first score",
  "latestScore": "Your latest score ({score}, on {date}) falls in the group <b>{group}</b>.",
  "latestAnswer": "Your latest answer ({answer}, on {date}) falls in the group <b>{group}</b>.",
  "changeLower": {
    "one": "Your latest score ({score}, on {date}) is {points} point lower than your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>.",
    "other": "Your latest score ({score}, on {date}) is {points} points lower than your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>."
  },
  "changeHigher": {
    "one": "Your latest score ({score}, on {date}) is {points} point higher than your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>.",
    "other": "Your latest score ({score}, on {date}) is {points} points higher than your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>."
  },
  "changeSame": "Your latest score ({score}, on {date}) is the same as your score before it ({previous}, on {previousDate}). That falls in the group <b>{group}</b>.",
  "changeNeedsTwo": "Your score is {score} (on {date}). The groups on this page show how a score changed. Add a second score to see your group.",
  "detailYes": "You answered <b>yes</b> for this topic. That is the group <b>{group}</b>.",
  "detailNo": "You answered <b>no</b> for this topic. That is the group <b>{group}</b>.",
  "share": "{count} out of 100 young people are in this group.",
  "shareFiltered": "{count} out of 100 young people with the chosen filters are in this group.",
  "notDiagnosis": "This is not medical advice and not a diagnosis. The groups come from test data and may not fit your situation. Please discuss your answers with a healthcare professional, such as the doctor or nurse who treated you.",
  "hideScore": "Hide my score",
  "showScore": "Show my score",
  "hideAnswer": "Hide my answer",
  "showAnswer": "Show my answer",
  "youTag": "You",
  "youTagSpoken": "(your group)",
  "presetSet": "The filters are set to your details. You can change them.",
  "presetTooFew": "The filters are not set to your details. There are too few people like you in the data to show a figure.",
  "chartTitle": "{topic}: your scores over time",
  "chartSummary": "Line chart of your {count} scores for {topic}, from {first} to {last}. The table below has every score.",
  "chartSummaryOne": "Chart with your score for {topic} on {date}. The table below has the score.",
  "bandLabel": "{group}: {count} out of 100",
  "bandsNote": "The coloured bands show the groups of young people in the STRONG AYA data. These numbers are test data.",
  "legendYou": "Your scores",
  "downloaded": "Your file is downloaded. Keep it in a safe place.",
  "uploadAdded": { "one": "{count} entry added from your file.", "other": "{count} entries added from your file." },
  "uploadAlready": { "one": "{count} was already here.", "other": "{count} were already here." },
  "uploadSkipped": { "one": "{count} could not be read and was skipped.", "other": "{count} could not be read and were skipped." },
  "uploadNothing": "This file has nothing that the portal knows.",
  "uploadUnreadable": "This file could not be read. Choose a file that you downloaded from this page.",
  "uploadTooLarge": "This file is too large. Choose a file that you downloaded from this page.",
  "removeTitle": "Remove your data?",
  "removeText": "This removes all your scores and details from this tab. You cannot undo this. Download your file first if you want to keep them.",
  "removeConfirm": "Remove my data",
  "removedAll": "Your scores and details are removed from this tab.",
  "idleTitle": "Are you still there?",
  "idleText": "Nothing happened on this page for a while. Your scores will be removed from this tab in 2 minutes.",
  "idleKeep": "Keep my data",
  "idleDownload": "Download and remove",
  "idleRemoved": "Your scores were removed from this tab after 30 minutes without activity. If you downloaded your file, you can open it again.",
  "downloadedAndRemoved": "Your file is downloaded and your scores are removed from this tab.",
  "printTitle": "My scores — STRONG-AYA Info Portal",
  "printNote": "Printed on {date}. I entered these scores myself. This is not a medical record."
}
};
