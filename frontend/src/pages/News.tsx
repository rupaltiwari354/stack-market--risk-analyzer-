import NewsPanel from '../components/NewsPanel';
import SearchBar from '../components/SearchBar';

export default function News() {
  return (
    <div className="space-y-4">
      <SearchBar />
      <NewsPanel limit={20} />
    </div>
  );
}
