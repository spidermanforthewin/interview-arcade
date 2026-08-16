import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ALL_CATEGORIES, CAREER_PROMPTS, CATEGORY_META, LANGUAGE_META, QUESTIONS, questionMatchesLanguage, STUDY_LANGUAGES } from './src/content';
import { loadProgress, nextStreak, saveProgress, todayKey } from './src/progress';
import { Category, Language, Question, StudySession, UserProgress } from './src/types';
import type { Session } from '@supabase/supabase-js';
import { AccountScreen } from './src/AccountScreen';
import { AccessMode, loadAccessMode, saveAccessMode } from './src/access';
import { completeAuthCallback, supabase } from './src/supabase';
import { fetchCloudProgress, mergeProgress, saveCloudProgress } from './src/sync';
import { dueReviewCount, selectPracticeQuestions, updateQuestionStats } from './src/learning';
import { OnboardingScreen } from './src/OnboardingScreen';
import { loadQuestionBank } from './src/questionBank';
import { HomeBannerAd } from './src/AdPlacements';

type Tab = 'Home' | 'Practice' | 'Career' | 'Progress';
type Screen = 'tabs' | 'quiz' | 'results' | 'account';

const pct = (value: number, total: number) => total ? Math.round((value / total) * 100) : 0;

export default function App() {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [questions, setQuestions] = useState<Question[]>(QUESTIONS);
  const [tab, setTab] = useState<Tab>('Home');
  const [screen, setScreen] = useState<Screen>('tabs');
  const [queue, setQueue] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [sessionAnswers, setSessionAnswers] = useState<Record<string, boolean>>({});
  const [correct, setCorrect] = useState(0);
  const [sessionCategory, setSessionCategory] = useState<Category | 'Mixed'>('Mixed');
  const [selectedLanguage, setSelectedLanguage] = useState<Language | 'All'>('All');
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);
  const [accessMode, setAccessMode] = useState<AccessMode | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isBooting, setIsBooting] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([loadProgress(), loadAccessMode(), loadQuestionBank()]).then(([savedProgress, savedMode, loadedQuestions]) => {
      if (!alive) return;
      setProgress(savedProgress); setAccessMode(savedMode); setQuestions(loadedQuestions); setIsBooting(false);
    });
    if (!supabase) return () => { alive = false; };
    supabase.auth.getSession().then(({ data }) => { if (alive && data.session) { setSession(data.session); setAccessMode('account'); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!alive) return;
      setSession(nextSession);
      if (nextSession) {
        void saveAccessMode('account');
        setAccessMode('account');
        setScreen('tabs');
      }
    });
    const handleAuthLink = async (url: string) => {
      try { await completeAuthCallback(url); }
      catch { if (alive) Alert.alert('Sign-in link could not be completed', 'Please return to the app and sign in with your email and password.'); }
    };
    void Linking.getInitialURL().then(url => { if (url) void handleAuthLink(url); });
    const linkSubscription = Linking.addEventListener('url', ({ url }) => { void handleAuthLink(url); });
    return () => { alive = false; listener.subscription.unsubscribe(); linkSubscription.remove(); };
  }, []);

  const persist = (updated: UserProgress) => {
    setProgress(updated); void saveProgress(updated);
    if (session?.user.id) void saveCloudProgress(session.user.id, updated).catch(() => undefined);
  };

  const continueAsGuest = () => {
    void saveAccessMode('guest'); setAccessMode('guest'); setScreen('tabs');
  };

  const completeAuthentication = async (nextSession: Session) => {
    if (!progress) return;
    let merged = progress;
    try { merged = mergeProgress(progress, await fetchCloudProgress(nextSession.user.id)); }
    catch { Alert.alert('Signed in — sync will retry', 'Your local progress is safe. Check your connection and open your account later to sync.'); }
    setSession(nextSession); setProgress(merged); await saveProgress(merged); await saveAccessMode('account'); setAccessMode('account');
    try { await saveCloudProgress(nextSession.user.id, merged); } catch { /* Local progress remains available offline. */ }
    setScreen('tabs');
  };

  const signOut = () => { setSession(null); void saveAccessMode('guest'); setAccessMode('guest'); setScreen('tabs'); };
  const saveCareerNote = (id: string, note: string) => {
    if (!progress) return;
    persist({ ...progress, careerNotes: { ...progress.careerNotes, [id]: note } });
  };

  const startQuiz = (category: Category | 'Mixed', count = 10, language: Language | 'All' = 'All') => {
    const candidates = questions.filter(item => questionMatchesLanguage(item, language));
    if (!candidates.length) { Alert.alert('No drill available yet', `We are building ${language} questions for this module. Try Mixed practice or another module.`); return; }
    const newQueue = selectPracticeQuestions(candidates, progress!, { category, count: Math.min(count, candidates.length) });
    beginQuiz(newQueue, category);
  };

  const beginQuiz = (newQueue: Question[], category: Category | 'Mixed', timeLimitSeconds: number | null = null) => {
    setQueue(newQueue);
    persist({ ...progress!, currentQuestionId: newQueue[0]?.id });
    setIndex(0); setSelected(null); setSessionAnswers({}); setCorrect(0); setSessionCategory(category); setSecondsRemaining(timeLimitSeconds); setScreen('quiz');
  };

  const startReview = () => {
    const reviewCards = questions.filter(question => Boolean(progress?.questionStats?.[question.id]) && new Date(progress!.questionStats![question.id].nextReviewAt).getTime() <= Date.now());
    if (!reviewCards.length) { Alert.alert('You are up to date', 'Finish more drills and your revision queue will appear here.'); return; }
    beginQuiz(selectPracticeQuestions(reviewCards, progress!, { category: 'Mixed', count: Math.min(10, reviewCards.length) }), 'Mixed');
  };

  const startTimedMock = (language: Language | 'All' = 'All') => {
    const candidates = questions.filter(question => questionMatchesLanguage(question, language));
    beginQuiz(selectPracticeQuestions(candidates, progress!, { category: 'Mixed', count: Math.min(25, candidates.length) }), 'Mixed', 25 * 60);
  };

  useEffect(() => {
    if (screen !== 'quiz' || secondsRemaining === null) return;
    if (secondsRemaining <= 0) { setScreen('results'); return; }
    const timer = setInterval(() => setSecondsRemaining(value => value === null ? null : value - 1), 1000);
    return () => clearInterval(timer);
  }, [screen, secondsRemaining]);

  const chooseAnswer = (answer: number) => {
    if (selected !== null) return;
    setSelected(answer);
    const isCorrect = answer === queue[index].answer;
    setSessionAnswers(value => ({ ...value, [queue[index].id]: isCorrect }));
    if (isCorrect) setCorrect(value => value + 1);
  };

  const nextQuestion = () => {
    if (index + 1 < queue.length) {
      const next = index + 1;
      setIndex(next); setSelected(null);
      persist({ ...progress!, currentQuestionId: queue[next].id });
      return;
    }
    setScreen('results');
  };

  const finishQuiz = () => {
    if (!progress) return;
    const finalCorrect = correct;
    const now = new Date();
    const session: StudySession = { date: now.toISOString(), correct: finalCorrect, total: queue.length, category: sessionCategory };
    const answered = { ...progress.answered };
    queue.forEach(item => { if (item.id in sessionAnswers) answered[item.id] = sessionAnswers[item.id]; });
    const streakStep = nextStreak(progress.lastStudyDate, now);
    persist({
      ...progress,
      answered,
      history: [session, ...progress.history].slice(0, 30),
      questionStats: updateQuestionStats(progress, sessionAnswers, now),
      streak: streakStep === -1 ? progress.streak : (streakStep ? progress.streak + 1 : 1),
      lastStudyDate: todayKey(now),
      currentQuestionId: undefined
    });
    setSecondsRemaining(null); setScreen('tabs'); setTab('Progress');
  };

  const saveAndExit = () => {
    if (!progress || !queue[index]) return;
    persist({ ...progress, currentQuestionId: queue[index].id });
    setSecondsRemaining(null); setScreen('tabs');
  };

  if (!progress || isBooting) return <Loading />;
  if (accessMode === null || (accessMode === 'account' && !session)) return <AccountScreen initial session={null} onGuest={continueAsGuest} onAuthenticated={completeAuthentication} onSignOut={signOut} />;
  if (screen === 'account') return <AccountScreen session={session} onGuest={continueAsGuest} onAuthenticated={completeAuthentication} onSignOut={signOut} onClose={() => setScreen('tabs')} />;
  if (!progress.profile?.onboardingComplete) return <OnboardingScreen onComplete={profile => persist({ ...progress, profile })} />;
  const dailyAnswered = progress.history.filter(item => item.date.slice(0, 10) === todayKey()).reduce((sum, item) => sum + item.total, 0);
  const reviewsDue = dueReviewCount(progress);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      {screen === 'quiz' && queue[index] && <Quiz question={queue[index]} number={index + 1} total={queue.length} secondsRemaining={secondsRemaining} selected={selected} onChoose={chooseAnswer} onNext={nextQuestion} onExit={saveAndExit} />}
      {screen === 'results' && <Results correct={correct} total={queue.length} category={sessionCategory} onFinish={finishQuiz} />}
      {screen === 'tabs' && <View style={styles.app}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {tab === 'Home' && <Home progress={progress} libraryTotal={questions.length} dailyGoal={progress.profile.dailyGoal} dailyAnswered={dailyAnswered} reviewsDue={reviewsDue} onReview={startReview} onStart={() => startQuiz('Mixed')} onResume={() => {
            const question = questions.find(item => item.id === progress.currentQuestionId);
            if (question) { setQueue([question]); setIndex(0); setSelected(null); setSessionAnswers({}); setCorrect(0); setSessionCategory(question.category); setScreen('quiz'); }
          }} onAccount={() => setScreen('account')} />}
          {tab === 'Practice' && <Practice progress={progress} questions={questions} language={selectedLanguage} onLanguageChange={setSelectedLanguage} onStart={startQuiz} onStartTimedMock={startTimedMock} />}
          {tab === 'Career' && <Career progress={progress} onSaveNote={saveCareerNote} onStart={startQuiz} />}
          {tab === 'Progress' && <Progress progress={progress} questions={questions} />}
        </ScrollView>
        <TabBar active={tab} onChange={setTab} />
      </View>}
    </SafeAreaView>
  );
}

function Loading() { return <SafeAreaView style={[styles.safe, styles.center]}><ActivityIndicator color="#AFA5FF" size="large" /><Text style={styles.loadingText}>Opening your study space...</Text></SafeAreaView>; }

function Home({ progress, libraryTotal, dailyGoal, dailyAnswered, reviewsDue, onReview, onStart, onResume, onAccount }: { progress: UserProgress; libraryTotal: number; dailyGoal: number; dailyAnswered: number; reviewsDue: number; onReview: () => void; onStart: () => void; onResume: () => void; onAccount: () => void }) {
  const completion = pct(Object.keys(progress.answered).length, libraryTotal);
  const hasResume = Boolean(progress.currentQuestionId);
  return <>
    <View style={styles.header}><View><Text style={styles.eyebrow}>INTERVIEW-TO-OFFER PATH</Text><Text style={styles.title}>Make today count.</Text></View><Pressable onPress={onAccount} style={styles.avatar}><Text style={styles.avatarText}>I</Text></Pressable></View>
    <LinearGradient colors={['#7666F3', '#5840C9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <View style={styles.heroTop}><Text style={styles.heroLabel}>DAILY FOCUS</Text><View style={styles.streakPill}><Text>{progress.streak || 0} day streak</Text></View></View>
      <Text style={styles.heroTitle}>Build your interview edge</Text><Text style={styles.heroSub}>A focused sprint across technical skills, career judgment, and real interview scenarios.</Text>
      <View style={styles.goalRow}><View style={styles.goalTrack}><View style={[styles.goalFill, { width: `${Math.min(100, pct(dailyAnswered, dailyGoal))}%` }]} /></View><Text style={styles.goalText}>{Math.min(dailyAnswered, dailyGoal)}/{dailyGoal}</Text></View>
      <Pressable style={styles.primaryButton} onPress={onStart}><Text style={styles.primaryText}>Start daily sprint</Text><Text style={styles.primaryArrow}>{'>'}</Text></Pressable>
    </LinearGradient>
    {hasResume && <Pressable style={styles.resumeCard} onPress={onResume}><View><Text style={styles.cardOverline}>PICK UP WHERE YOU LEFT OFF</Text><Text style={styles.resumeTitle}>Resume your last question</Text></View><Text style={styles.resumeArrow}>{'>'}</Text></Pressable>}
    {reviewsDue > 0 && <Pressable style={[styles.resumeCard, { borderColor: '#614C32', backgroundColor: '#211B19' }]} onPress={onReview}><View><Text style={[styles.cardOverline, { color: '#D3AB73' }]}>REVISION QUEUE</Text><Text style={styles.resumeTitle}>{reviewsDue} question{reviewsDue === 1 ? '' : 's'} ready to revisit</Text></View><Text style={[styles.resumeArrow, { color: '#FFD08C' }]}>{'>'}</Text></Pressable>}
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Your momentum</Text><Text style={styles.muted}>Career path</Text></View>
    <View style={styles.metrics}><Metric value={`${completion}%`} label="Curriculum covered" /><Metric value={`${progress.history.length}`} label="Sessions completed" /><Metric value={`${progress.streak || 0}`} label="Current streak" /></View>
    <View style={[styles.recommendation, { marginTop: 14, backgroundColor: '#11192C', borderColor: '#2B4160' }]}><View style={[styles.moduleIcon, { backgroundColor: '#18324A' }]}><Text style={{ color: '#8ED5FF', fontSize: 14, fontWeight: '900' }}>{libraryTotal}</Text></View><View style={styles.flex}><Text style={styles.recommendationTitle}>Growing practice library</Text><Text style={styles.muted}>Offline starter loaded. Reviewed packs grow this to 5,000 questions.</Text></View></View>
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Recommended next</Text><Text style={styles.seeAll}>Practice</Text></View>
    <View style={styles.recommendation}><View style={[styles.moduleIcon, { backgroundColor: '#312F58' }]}><Text style={{ color: '#B9AEFF', fontSize: 13, fontWeight: '900' }}>JAVA</Text></View><View style={styles.flex}><Text style={styles.recommendationTitle}>Modern Java & concurrency</Text><Text style={styles.muted}>Records, virtual threads, streams</Text></View><Text style={styles.levelTag}>NEW</Text></View>
    <HomeBannerAd />
  </>;
}

function Practice({ progress, questions, language, onLanguageChange, onStart, onStartTimedMock }: { progress: UserProgress; questions: Question[]; language: Language | 'All'; onLanguageChange: (language: Language | 'All') => void; onStart: (category: Category | 'Mixed', count?: number, language?: Language | 'All') => void; onStartTimedMock: (language: Language | 'All') => void }) {
  return <>
    <View style={styles.header}><View><Text style={styles.eyebrow}>PRACTICE LIBRARY</Text><Text style={styles.title}>Choose a track.</Text></View></View>
    <Text style={styles.intro}>High-signal drills for modern technical interviews—from Java and system design to AI, cloud, and security.</Text>
    <Pressable style={styles.mixedCard} onPress={() => onStart('Mixed', 15, language)}><LinearGradient colors={['#1B2340', '#151A2E']} style={styles.mixedInner}><Text style={styles.mixedEmoji}>◆</Text><View style={styles.flex}><Text style={styles.mixedTitle}>{language === 'All' ? 'Mixed mock' : `${language} mock`}</Text><Text style={styles.muted}>15 questions · interview mode</Text></View><Text style={styles.resumeArrow}>→</Text></LinearGradient></Pressable>
    <Text style={[styles.eyebrow, { marginBottom: 10 }]}>LANGUAGE PACK</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 18 }}>
      <Pressable onPress={() => onLanguageChange('All')} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 11, backgroundColor: language === 'All' ? '#7163EA' : '#171C31', borderWidth: 1, borderColor: language === 'All' ? '#958BFF' : '#303752' }}><Text style={{ color: language === 'All' ? '#FFFFFF' : '#ABB2C8', fontWeight: '800', fontSize: 12 }}>All tracks</Text></Pressable>
      {STUDY_LANGUAGES.map(item => <Pressable key={item} onPress={() => onLanguageChange(item)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 11, backgroundColor: language === item ? `${LANGUAGE_META[item].color}28` : '#171C31', borderWidth: 1, borderColor: language === item ? LANGUAGE_META[item].color : '#303752' }}><Text style={{ color: language === item ? LANGUAGE_META[item].color : '#ABB2C8', fontWeight: '800', fontSize: 12 }}>{LANGUAGE_META[item].icon}</Text></Pressable>)}
    </ScrollView>
    <Pressable style={[styles.recommendation, { marginBottom: 23, backgroundColor: '#1E1B38', borderColor: '#4A4078' }]} onPress={() => onStartTimedMock(language)}><View style={[styles.moduleIcon, { backgroundColor: '#393064' }]}><Text style={{ color: '#D4CDFF', fontSize: 17, fontWeight: '900' }}>25</Text></View><View style={styles.flex}><Text style={styles.recommendationTitle}>Timed interview mock</Text><Text style={styles.muted}>25 questions · 25 minutes · results review</Text></View><Text style={styles.resumeArrow}>→</Text></Pressable>
    <Text style={styles.sectionTitle}>Modules</Text>
    {ALL_CATEGORIES.map(category => {
      const moduleQuestions = questions.filter(item => item.category === category && questionMatchesLanguage(item, language));
      const attempted = moduleQuestions.filter(item => item.id in progress.answered).length;
      const meta = CATEGORY_META[category];
      if (!moduleQuestions.length) return null;
      return <Pressable key={category} style={styles.moduleCard} onPress={() => onStart(category, 10, language)}><View style={[styles.moduleIcon, { backgroundColor: `${meta.color}20` }]}><Text style={[styles.moduleSymbol, { color: meta.color }]}>{meta.icon}</Text></View><View style={styles.flex}><View style={styles.moduleTitleRow}><Text style={styles.moduleTitle}>{category}</Text><Text style={styles.moduleCount}>{moduleQuestions.length} Qs</Text></View><Text style={styles.moduleDesc}>{meta.description}</Text><View style={styles.tinyTrack}><View style={[styles.tinyFill, { width: `${pct(attempted, moduleQuestions.length)}%`, backgroundColor: meta.color }]} /></View></View><Text style={styles.chevron}>›</Text></Pressable>;
    })}
  </>;
}

function Career({ progress, onSaveNote, onStart }: { progress: UserProgress; onSaveNote: (id: string, note: string) => void; onStart: (category: Category | 'Mixed', count?: number) => void }) {
  const [promptIndex, setPromptIndex] = useState(0);
  const prompt = CAREER_PROMPTS[promptIndex];
  const [note, setNote] = useState(progress.careerNotes?.[prompt.id] ?? '');

  useEffect(() => { setNote(progress.careerNotes?.[prompt.id] ?? ''); }, [progress.careerNotes, prompt.id]);

  const save = () => {
    onSaveNote(prompt.id, note.trim());
    Alert.alert('Story saved', 'Your private practice note is saved on this device.');
  };

  return <>
    <View style={styles.header}><View><Text style={styles.eyebrow}>CAREER STUDIO</Text><Text style={styles.title}>Prepare the whole conversation.</Text></View></View>
    <Text style={styles.intro}>Technical skill gets you shortlisted. Clear stories and calm offer conversations help you convert the opportunity.</Text>
    <View style={[styles.mixedCard, { marginBottom: 20 }]}><LinearGradient colors={['#2A2344', '#171B32']} style={{ padding: 18 }}><Text style={[styles.eyebrow, { color: '#D5CAFF' }]}>STAR STORY BUILDER</Text><Text style={[styles.mixedTitle, { marginTop: 8 }]}>{prompt.title}</Text><Text style={[styles.muted, { lineHeight: 19, marginTop: 7 }]}>{prompt.prompt}</Text><View style={{ marginTop: 14, padding: 11, borderRadius: 10, backgroundColor: '#FFFFFF12' }}><Text style={{ color: '#CFCBFF', fontSize: 12, lineHeight: 17 }}>Tip: {prompt.hint}</Text></View><TextInput value={note} onChangeText={setNote} multiline placeholder="Write your private practice notes…" placeholderTextColor="#7D86A5" textAlignVertical="top" style={{ minHeight: 116, marginTop: 14, color: '#F2F3FB', fontSize: 14, lineHeight: 20, padding: 13, borderRadius: 13, backgroundColor: '#0E1222', borderWidth: 1, borderColor: '#414668' }} /><View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}><Pressable onPress={save} style={{ flex: 1, backgroundColor: '#EEEAFE', borderRadius: 12, paddingVertical: 12, alignItems: 'center' }}><Text style={{ color: '#332773', fontWeight: '800' }}>Save story</Text></Pressable><Pressable onPress={() => setPromptIndex(value => (value + 1) % CAREER_PROMPTS.length)} style={{ paddingHorizontal: 15, borderRadius: 12, borderWidth: 1, borderColor: '#615B92', justifyContent: 'center' }}><Text style={{ color: '#D5CFFF', fontWeight: '800' }}>Next</Text></Pressable></View></LinearGradient></View>
    <Text style={styles.sectionTitle}>Offer readiness</Text>
    <View style={[styles.scoreCard, { marginTop: 13, marginBottom: 17, flexDirection: 'column', gap: 0 }]}><Text style={styles.scoreHeadline}>Before you negotiate</Text><View style={{ gap: 10, marginTop: 9 }}><Text style={styles.muted}>1. Research a role-, location-, and experience-specific range.</Text><Text style={styles.muted}>2. Compare total compensation—not base salary alone.</Text><Text style={styles.muted}>3. Decide your target, questions, and non-negotiables before the call.</Text><Text style={styles.muted}>4. Ask calmly and truthfully; never invent another offer.</Text></View><Text style={{ color: '#7C759E', fontSize: 10, lineHeight: 14, marginTop: 14 }}>Educational preparation only—not legal, tax, or financial advice.</Text></View>
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Career drills</Text><Text style={styles.muted}>Practice now</Text></View>
    <Pressable style={styles.recommendation} onPress={() => onStart('Behavioral', 6)}><View style={[styles.moduleIcon, { backgroundColor: '#312F58' }]}><Text style={{ color: '#C5BEFF', fontSize: 20 }}>◌</Text></View><View style={styles.flex}><Text style={styles.recommendationTitle}>Behavioral & HR</Text><Text style={styles.muted}>STAR, ownership, conflict, leadership</Text></View><Text style={styles.resumeArrow}>→</Text></Pressable>
    <Pressable style={[styles.recommendation, { marginTop: 10 }]} onPress={() => onStart('Negotiation', 6)}><View style={[styles.moduleIcon, { backgroundColor: '#44254A' }]}><Text style={{ color: '#F7B4FF', fontSize: 20 }}>↗</Text></View><View style={styles.flex}><Text style={styles.recommendationTitle}>Salary negotiation</Text><Text style={styles.muted}>Offers, counteroffers, and trade-offs</Text></View><Text style={styles.resumeArrow}>→</Text></Pressable>
  </>;
}

function Progress({ progress, questions }: { progress: UserProgress; questions: Question[] }) {
  const totalCorrect = Object.values(progress.answered).filter(Boolean).length;
  const totalAnswered = Object.keys(progress.answered).length;
  const accuracy = pct(totalCorrect, totalAnswered);
  const history = progress.history.slice(0, 5);
  return <>
    <View style={styles.header}><View><Text style={styles.eyebrow}>YOUR PROGRESS</Text><Text style={styles.title}>Quiet progress adds up.</Text></View></View>
    <View style={styles.scoreCard}><View style={styles.scoreRing}><Text style={styles.scoreValue}>{accuracy}%</Text><Text style={styles.scoreSmall}>ACCURACY</Text></View><View style={styles.flex}><Text style={styles.scoreHeadline}>Interview readiness</Text><Text style={styles.muted}>Keep practice consistent. Your score becomes more reliable as you answer more questions.</Text><View style={styles.scoreStats}><Text style={styles.scoreStat}>{totalCorrect} right</Text><Text style={styles.scoreStat}>{totalAnswered} attempted</Text></View></View></View>
    <Text style={styles.sectionTitle}>Module mastery</Text>
    <View style={styles.masteryCard}>{ALL_CATEGORIES.map(category => {
      const moduleQuestions = questions.filter(item => item.category === category && item.id in progress.answered);
      const correct = moduleQuestions.filter(item => progress.answered[item.id]).length;
      return <View style={styles.masteryRow} key={category}><Text style={styles.masteryLabel}>{category}</Text><View style={styles.masteryTrack}><View style={[styles.masteryFill, { width: `${pct(correct, moduleQuestions.length)}%`, backgroundColor: CATEGORY_META[category].color }]} /></View><Text style={styles.masteryPercent}>{moduleQuestions.length ? `${pct(correct, moduleQuestions.length)}%` : '-'}</Text></View>;
    })}</View>
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Recent sessions</Text><Text style={styles.muted}>{progress.streak || 0} day streak</Text></View>
    {history.length ? history.map((session, i) => <View style={styles.historyCard} key={`${session.date}-${i}`}><View style={styles.historyIcon}><Text>OK</Text></View><View style={styles.flex}><Text style={styles.historyTitle}>{session.category} practice</Text><Text style={styles.muted}>{new Date(session.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - {session.total} questions</Text></View><Text style={styles.historyScore}>{pct(session.correct, session.total)}%</Text></View>) : <View style={styles.empty}><Text style={styles.emptyEmoji}>0</Text><Text style={styles.emptyTitle}>Your history will live here</Text><Text style={styles.muted}>Finish a practice session to see it.</Text></View>}
  </>;
}

function Quiz({ question, number, total, secondsRemaining, selected, onChoose, onNext, onExit }: { question: Question; number: number; total: number; secondsRemaining: number | null; selected: number | null; onChoose: (index: number) => void; onNext: () => void; onExit: () => void }) {
  const answered = selected !== null;
  const timerLabel = secondsRemaining === null ? null : `${Math.floor(secondsRemaining / 60)}:${String(secondsRemaining % 60).padStart(2, '0')}`;
  return <View style={styles.quizShell}>
    <View style={styles.quizTop}><Pressable onPress={onExit} hitSlop={12}><Text style={styles.exit}>×</Text></Pressable><Text style={styles.quizCount}>{timerLabel ? `${timerLabel} · ${number} of ${total}` : `${number} of ${total}`}</Text><View style={styles.quizSpacer} /></View>
    <View style={styles.quizProgress}><View style={[styles.quizProgressFill, { width: `${(number / total) * 100}%` }]} /></View>
    <ScrollView contentContainerStyle={styles.quizContent} showsVerticalScrollIndicator={false}><View style={styles.quizTags}><Text style={styles.categoryBadge}>{question.category}</Text>{question.language && <Text style={[styles.difficulty, { color: '#C2B9FF' }]}>{question.language}</Text>}<Text style={styles.difficulty}>{question.format === 'code_choice' ? 'Code choice' : question.format === 'bug_hunt' ? 'Bug hunt' : question.format === 'output_prediction' ? 'Output' : question.difficulty}</Text></View><Text style={styles.questionText}>{question.prompt}</Text>
      {question.code && <View style={{ backgroundColor: '#090D19', borderWidth: 1, borderColor: '#2B3354', borderRadius: 15, padding: 14, marginBottom: 17 }}><Text style={{ color: '#858EAC', fontSize: 10, fontWeight: '800', letterSpacing: .7, marginBottom: 8 }}>CODE</Text><Text selectable style={{ color: '#DDE2F5', fontFamily: 'monospace', fontSize: 12, lineHeight: 19 }}>{question.code}</Text></View>}
      <View style={styles.options}>{question.options.map((option, optionIndex) => { const isCorrect = optionIndex === question.answer; const isSelected = selected === optionIndex; const state = [styles.option, answered && isCorrect ? styles.optionCorrect : null, answered && isSelected && !isCorrect ? styles.optionWrong : null]; return <Pressable disabled={answered} key={option} style={state} onPress={() => onChoose(optionIndex)}><View style={[styles.optionLetter, answered && isCorrect ? styles.letterCorrect : null, answered && isSelected && !isCorrect ? styles.letterWrong : null]}><Text style={styles.optionLetterText}>{String.fromCharCode(65 + optionIndex)}</Text></View><Text style={styles.optionText}>{option}</Text>{answered && isCorrect && <Text style={styles.answerMark}>OK</Text>}</Pressable>; })}</View>
      {answered && <View style={[styles.explanation, selected === question.answer ? styles.explanationGood : styles.explanationTry]}><Text style={styles.explanationTitle}>{selected === question.answer ? 'Nice work.' : 'A useful one to revisit.'}</Text><Text style={styles.explanationText}>{question.explanation}</Text></View>}
    </ScrollView>
    {answered && <View style={styles.quizFooter}><Pressable style={styles.nextButton} onPress={onNext}><Text style={styles.nextText}>{number === total ? 'See results' : 'Next question'}</Text><Text style={styles.primaryArrow}>{'>'}</Text></Pressable></View>}
  </View>;
}

function Results({ correct, total, category, onFinish }: { correct: number; total: number; category: string; onFinish: () => void }) {
  const score = pct(correct, total); const note = score >= 80 ? 'That is excellent interview practice.' : score >= 60 ? 'You are building a solid base.' : 'Every miss is a sharper revision cue.';
  return <View style={styles.results}><View style={styles.resultGlow} /><Text style={styles.eyebrow}>SESSION COMPLETE</Text><Text style={styles.resultTitle}>You showed up.</Text><Text style={styles.resultSub}>{note}</Text><View style={styles.bigScore}><Text style={styles.bigScoreValue}>{score}%</Text><Text style={styles.bigScoreLabel}>{correct} correct out of {total}</Text></View><View style={styles.resultDetails}><View><Text style={styles.resultDetailValue}>{category}</Text><Text style={styles.resultDetailLabel}>FOCUS</Text></View><View style={styles.resultLine} /><View><Text style={styles.resultDetailValue}>+1</Text><Text style={styles.resultDetailLabel}>SESSION</Text></View></View><Pressable style={styles.finishButton} onPress={onFinish}><Text style={styles.primaryText}>Save & view progress</Text><Text style={styles.primaryArrow}>{'>'}</Text></Pressable><Text style={styles.adNote}>Rewarded explanations can be added here, only on your choice.</Text></View>;
}

function Metric({ value, label }: { value: string; label: string }) { return <View style={styles.metric}><Text style={styles.metricValue}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>; }
function TabBar({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) { return <View style={styles.tabbar}>{(['Home', 'Practice', 'Career', 'Progress'] as Tab[]).map(item => <Pressable key={item} style={styles.tab} onPress={() => onChange(item)}><Text style={[styles.tabIcon, active === item && styles.tabActive]}>{item === 'Home' ? 'H' : item === 'Practice' ? 'P' : item === 'Career' ? 'C' : 'R'}</Text><Text style={[styles.tabText, active === item && styles.tabTextActive]}>{item}</Text></Pressable>)}</View>; }

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B1020' }, app: { flex: 1 }, center: { alignItems: 'center', justifyContent: 'center' }, loadingText: { color: '#AEB4C8', marginTop: 16, fontSize: 15 }, scroll: { padding: 20, paddingBottom: 104 }, header: { paddingTop: 18, paddingBottom: 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, eyebrow: { color: '#948BEB', fontWeight: '800', fontSize: 11, letterSpacing: 1.3 }, title: { color: '#F7F7FC', fontWeight: '800', fontSize: 29, letterSpacing: -0.7, marginTop: 5 }, avatar: { height: 40, width: 40, borderRadius: 20, backgroundColor: '#242849', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#373C62' }, avatarText: { color: '#CEC8FF', fontWeight: '800', fontSize: 17 }, hero: { borderRadius: 24, padding: 21, overflow: 'hidden', shadowColor: '#5140D4', shadowOpacity: .36, shadowRadius: 20, elevation: 9 }, heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, heroLabel: { color: '#D8D5FF', fontSize: 10, fontWeight: '900', letterSpacing: 1.2 }, streakPill: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: '#FFFFFF22', borderRadius: 20 }, heroTitle: { color: 'white', fontSize: 25, fontWeight: '800', letterSpacing: -0.5, marginTop: 20 }, heroSub: { color: '#E3E1FF', fontSize: 14, lineHeight: 20, marginTop: 7, maxWidth: 280 }, goalRow: { flexDirection: 'row', alignItems: 'center', marginTop: 21, gap: 10 }, goalTrack: { height: 6, flex: 1, borderRadius: 8, backgroundColor: '#FFFFFF36', overflow: 'hidden' }, goalFill: { height: '100%', backgroundColor: '#FFFFFF', borderRadius: 8 }, goalText: { color: '#F2F0FF', fontWeight: '800', fontSize: 12 }, primaryButton: { marginTop: 21, height: 50, paddingHorizontal: 17, borderRadius: 15, backgroundColor: '#FFFFFF', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, primaryText: { color: '#302678', fontWeight: '800', fontSize: 15 }, primaryArrow: { color: '#302678', fontWeight: '800', fontSize: 22 }, resumeCard: { marginTop: 14, padding: 18, borderRadius: 18, backgroundColor: '#141A2E', borderWidth: 1, borderColor: '#252C4A', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, cardOverline: { color: '#8890AC', fontSize: 10, fontWeight: '800', letterSpacing: .8 }, resumeTitle: { color: '#F1F2F8', marginTop: 4, fontWeight: '700', fontSize: 15 }, resumeArrow: { color: '#BDB7FF', fontSize: 23, fontWeight: '700' }, sectionHead: { marginTop: 29, marginBottom: 13, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, sectionTitle: { color: '#F2F3F8', fontSize: 18, fontWeight: '800', letterSpacing: -.2 }, muted: { color: '#8D95AE', fontSize: 12 }, seeAll: { color: '#AFA6FF', fontSize: 13, fontWeight: '700' }, metrics: { flexDirection: 'row', gap: 9 }, metric: { flex: 1, minHeight: 87, borderRadius: 16, backgroundColor: '#151A2D', borderWidth: 1, borderColor: '#232A46', padding: 13, justifyContent: 'space-between' }, metricValue: { color: '#F7F7FB', fontWeight: '800', fontSize: 22 }, metricLabel: { color: '#8D95AE', fontSize: 10, lineHeight: 13 }, recommendation: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 17, backgroundColor: '#151A2D', borderWidth: 1, borderColor: '#232A46' }, flex: { flex: 1 }, moduleIcon: { height: 44, width: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, levelTag: { fontSize: 9, letterSpacing: .7, fontWeight: '900', color: '#6ED6B8', backgroundColor: '#183B38', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 7 }, recommendationTitle: { color: '#ECEEF6', fontWeight: '700', fontSize: 14, marginBottom: 3 }, intro: { fontSize: 14, lineHeight: 21, color: '#9BA3BA', marginBottom: 22 }, mixedCard: { borderRadius: 19, overflow: 'hidden', marginBottom: 29, borderWidth: 1, borderColor: '#303961' }, mixedInner: { padding: 17, flexDirection: 'row', alignItems: 'center', gap: 13 }, mixedEmoji: { color: '#C5BEFF', fontSize: 25 }, mixedTitle: { color: '#F5F5FB', fontWeight: '800', fontSize: 16, marginBottom: 4 }, moduleCard: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#202642', flexDirection: 'row', alignItems: 'center', gap: 12 }, moduleSymbol: { fontSize: 20, fontWeight: '800' }, moduleTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, moduleTitle: { color: '#F1F2F7', fontWeight: '700', fontSize: 16 }, moduleCount: { color: '#8D95AE', fontSize: 11 }, moduleDesc: { color: '#8D95AE', marginTop: 3, fontSize: 12 }, tinyTrack: { height: 3, borderRadius: 2, backgroundColor: '#272E4C', marginTop: 9, overflow: 'hidden' }, tinyFill: { height: 3, borderRadius: 2 }, chevron: { color: '#7E86A2', fontSize: 25, marginLeft: 4 }, scoreCard: { backgroundColor: '#151A2D', borderWidth: 1, borderColor: '#293154', borderRadius: 22, padding: 18, flexDirection: 'row', gap: 16, marginBottom: 29 }, scoreRing: { height: 102, width: 102, borderRadius: 51, borderWidth: 8, borderColor: '#7666F3', alignItems: 'center', justifyContent: 'center', backgroundColor: '#11162A' }, scoreValue: { color: '#F5F5FB', fontSize: 25, fontWeight: '900' }, scoreSmall: { fontSize: 8, color: '#949ABC', fontWeight: '800', letterSpacing: .6 }, scoreHeadline: { color: '#F2F3F8', fontSize: 16, fontWeight: '800', marginBottom: 5 }, scoreStats: { flexDirection: 'row', gap: 13, marginTop: 11 }, scoreStat: { color: '#BEB9FF', fontSize: 11, fontWeight: '700' }, masteryCard: { backgroundColor: '#151A2D', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#232A46', marginTop: 13 }, masteryRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginVertical: 8 }, masteryLabel: { color: '#C3C8D7', fontSize: 11, width: 72 }, masteryTrack: { flex: 1, height: 6, borderRadius: 6, backgroundColor: '#292F4A', overflow: 'hidden' }, masteryFill: { height: '100%', borderRadius: 6 }, masteryPercent: { color: '#AEB5C9', fontWeight: '700', fontSize: 11, width: 29, textAlign: 'right' }, historyCard: { paddingVertical: 13, borderBottomColor: '#222843', borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 11 }, historyIcon: { height: 31, width: 31, borderRadius: 10, backgroundColor: '#193B37', alignItems: 'center', justifyContent: 'center' }, historyTitle: { color: '#E9EAF2', fontWeight: '700', fontSize: 13, marginBottom: 2 }, historyScore: { color: '#7AE0BE', fontWeight: '900', fontSize: 14 }, empty: { alignItems: 'center', paddingVertical: 35, borderRadius: 18, backgroundColor: '#13182B' }, emptyEmoji: { color: '#8D84F2', fontSize: 31 }, emptyTitle: { color: '#F1F2F8', fontWeight: '700', marginTop: 10, marginBottom: 4 }, tabbar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 76, paddingHorizontal: 23, backgroundColor: '#101527', borderTopWidth: 1, borderTopColor: '#202744', flexDirection: 'row', justifyContent: 'space-between' }, tab: { alignItems: 'center', justifyContent: 'center', minWidth: 60 }, tabIcon: { color: '#6F7792', fontSize: 23, height: 29 }, tabActive: { color: '#B5AEFF' }, tabText: { color: '#747C96', fontSize: 10, fontWeight: '600' }, tabTextActive: { color: '#C5C0FF', fontWeight: '800' }, quizShell: { flex: 1, backgroundColor: '#0B1020' }, quizTop: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, exit: { color: '#B7BCD0', fontSize: 31, fontWeight: '300', lineHeight: 31 }, quizCount: { color: '#9FA6BA', fontSize: 13, fontWeight: '700' }, quizSpacer: { width: 31 }, quizProgress: { height: 4, backgroundColor: '#252B46' }, quizProgressFill: { height: 4, backgroundColor: '#8376FA' }, quizContent: { padding: 20, paddingTop: 29, paddingBottom: 35 }, quizTags: { flexDirection: 'row', gap: 9, alignItems: 'center' }, categoryBadge: { color: '#C1BAFF', backgroundColor: '#292559', fontSize: 11, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }, difficulty: { color: '#959DB4', fontSize: 12, fontWeight: '700' }, questionText: { color: '#F7F7FA', fontSize: 25, lineHeight: 33, letterSpacing: -.4, fontWeight: '700', marginTop: 23, marginBottom: 27 }, options: { gap: 11 }, option: { minHeight: 64, borderRadius: 16, backgroundColor: '#151A2D', borderWidth: 1, borderColor: '#29304D', padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 }, optionCorrect: { backgroundColor: '#173A35', borderColor: '#3AB997' }, optionWrong: { backgroundColor: '#40242D', borderColor: '#D66579' }, optionLetter: { height: 29, width: 29, borderRadius: 9, backgroundColor: '#282F4C', alignItems: 'center', justifyContent: 'center' }, letterCorrect: { backgroundColor: '#2EA989' }, letterWrong: { backgroundColor: '#B85066' }, optionLetterText: { color: '#DEE1EC', fontWeight: '800', fontSize: 12 }, optionText: { color: '#E1E3EC', fontSize: 14, flex: 1, lineHeight: 19 }, answerMark: { color: '#85E8CA', fontWeight: '900', fontSize: 18 }, explanation: { marginTop: 23, padding: 16, borderRadius: 15, borderWidth: 1 }, explanationGood: { backgroundColor: '#14322F', borderColor: '#276A5D' }, explanationTry: { backgroundColor: '#30242B', borderColor: '#6B4550' }, explanationTitle: { color: '#F1F3F8', fontWeight: '800', marginBottom: 5, fontSize: 14 }, explanationText: { color: '#C5C9D5', fontSize: 13, lineHeight: 19 }, quizFooter: { padding: 18, paddingTop: 13, borderTopWidth: 1, borderTopColor: '#202641', backgroundColor: '#101527' }, nextButton: { borderRadius: 15, height: 52, backgroundColor: '#F4F2FF', paddingHorizontal: 18, alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row' }, nextText: { color: '#2D2670', fontWeight: '800', fontSize: 15 }, results: { flex: 1, padding: 25, justifyContent: 'center', backgroundColor: '#0B1020', overflow: 'hidden' }, resultGlow: { position: 'absolute', height: 380, width: 380, backgroundColor: '#3B2B9E', opacity: .3, borderRadius: 220, top: -120, alignSelf: 'center' }, resultTitle: { color: '#F8F8FC', fontWeight: '800', letterSpacing: -.7, fontSize: 36, marginTop: 7 }, resultSub: { color: '#AEB5C8', fontSize: 15, lineHeight: 22, marginTop: 9 }, bigScore: { alignItems: 'center', justifyContent: 'center', height: 190, width: 190, borderRadius: 95, borderWidth: 11, borderColor: '#7A6AF4', backgroundColor: '#161831', alignSelf: 'center', marginVertical: 35 }, bigScoreValue: { color: '#FFFFFF', fontSize: 45, fontWeight: '900' }, bigScoreLabel: { color: '#BFC4D8', marginTop: 4, fontSize: 12 }, resultDetails: { padding: 17, backgroundColor: '#151A2D', borderRadius: 18, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' }, resultDetailValue: { color: '#F1F2F8', fontSize: 16, fontWeight: '800', textAlign: 'center' }, resultDetailLabel: { color: '#848CA9', marginTop: 3, fontSize: 9, letterSpacing: .8, fontWeight: '800', textAlign: 'center' }, resultLine: { height: 30, width: 1, backgroundColor: '#343B59' }, finishButton: { height: 53, borderRadius: 16, paddingHorizontal: 18, backgroundColor: '#F2F1FF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24 }, adNote: { color: '#69718D', textAlign: 'center', fontSize: 10, lineHeight: 15, marginTop: 17, paddingHorizontal: 20 }
});
