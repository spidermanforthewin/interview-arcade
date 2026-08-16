import { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LearnerProfile, TargetRole } from './types';

type Props = { onComplete: (profile: LearnerProfile) => void };
const roles: TargetRole[] = ['Software Engineer', 'Backend Engineer', 'AI Engineer', 'Data / ML', 'Cloud / DevOps', 'Career Switcher'];
const experience: LearnerProfile['experienceLevel'][] = ['Student', 'Fresher', '1–3 years', '3+ years'];
const goals = [5, 10, 20];

export function OnboardingScreen({ onComplete }: Props) {
  const [role, setRole] = useState<TargetRole>('Software Engineer');
  const [level, setLevel] = useState<LearnerProfile['experienceLevel']>('Fresher');
  const [goal, setGoal] = useState(10);
  return <SafeAreaView style={styles.safe}><ScrollView contentContainerStyle={styles.container}>
    <Text style={styles.eyebrow}>PERSONALIZE YOUR PATH</Text><Text style={styles.title}>What are you preparing for?</Text><Text style={styles.subtitle}>A few choices give you a more useful daily plan. You can change them later.</Text>
    <Text style={styles.label}>Target role</Text><View style={styles.chips}>{roles.map(item => <Choice key={item} label={item} active={role === item} onPress={() => setRole(item)} />)}</View>
    <Text style={styles.label}>Experience level</Text><View style={styles.chips}>{experience.map(item => <Choice key={item} label={item} active={level === item} onPress={() => setLevel(item)} />)}</View>
    <Text style={styles.label}>Daily question goal</Text><View style={styles.chips}>{goals.map(item => <Choice key={item} label={`${item} a day`} active={goal === item} onPress={() => setGoal(item)} />)}</View>
    <View style={styles.preview}><Text style={styles.previewTitle}>Your starter plan</Text><Text style={styles.previewText}>{role === 'AI Engineer' ? 'AI systems, data/ML, cloud and system design.' : role === 'Cloud / DevOps' ? 'Cloud, security, system design and backend fundamentals.' : role === 'Data / ML' ? 'Data, ML, SQL, AI systems and analytical foundations.' : 'DSA, language drills, backend fundamentals and interview communication.'}</Text></View>
    <Pressable onPress={() => onComplete({ targetRole: role, experienceLevel: level, dailyGoal: goal, onboardingComplete: true })} style={styles.button}><Text style={styles.buttonText}>Create my study path</Text><Text style={styles.arrow}>→</Text></Pressable>
  </ScrollView></SafeAreaView>;
}

function Choice({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) { return <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}><Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text></Pressable>; }

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0B1020' }, container: { padding: 24, paddingTop: 42, paddingBottom: 45 }, eyebrow: { color: '#9B91F4', fontSize: 11, fontWeight: '900', letterSpacing: 1.3 }, title: { color: '#F7F7FB', fontWeight: '900', fontSize: 30, letterSpacing: -.7, lineHeight: 37, marginTop: 7 }, subtitle: { color: '#A6AEC3', fontSize: 14, lineHeight: 21, marginTop: 9, marginBottom: 29 }, label: { color: '#DCE0EB', fontSize: 13, fontWeight: '800', marginBottom: 10, marginTop: 19 }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chip: { paddingHorizontal: 13, paddingVertical: 10, borderRadius: 12, backgroundColor: '#161C30', borderWidth: 1, borderColor: '#303853' }, chipActive: { backgroundColor: '#312C69', borderColor: '#887DFF' }, chipText: { color: '#ABB2C6', fontSize: 12, fontWeight: '700' }, chipTextActive: { color: '#E7E4FF' }, preview: { marginTop: 30, borderRadius: 17, padding: 16, backgroundColor: '#151A2D', borderColor: '#293151', borderWidth: 1 }, previewTitle: { color: '#F2F3FA', fontWeight: '800', marginBottom: 6, fontSize: 14 }, previewText: { color: '#A7AFBF', fontSize: 13, lineHeight: 19 }, button: { height: 53, borderRadius: 16, backgroundColor: '#7566F0', paddingHorizontal: 18, alignItems: 'center', justifyContent: 'space-between', flexDirection: 'row', marginTop: 24 }, buttonText: { color: 'white', fontWeight: '900', fontSize: 15 }, arrow: { color: 'white', fontWeight: '800', fontSize: 20 }
});
