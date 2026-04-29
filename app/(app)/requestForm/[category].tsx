import { useLocalSearchParams } from 'expo-router';
import RequestForm from '@/components/RequestForm';

export default function CategoryRequestScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  return <RequestForm category={category ?? 'Others'} />;
}
