import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import useDebounce from '../hooks/useDebounce';
import MediaCard from '../components/MediaCard';
import Pagination from '../components/Pagination';
import ReviewCard from '../components/ReviewCard';
import OnlineLookup from '../components/OnlineLookup';


// one config object per tab keeps the component generic
const TABS = {
    titles: {
        titles: {
            label: 'Titles',
            endpoint: '/media',
            sorts: { newest: 'Recently added', title: 'Title A-Z', rating: 'Highest rated', popular: 'Most reviewed', year: 'Release year'},
        },
        users: {
            label: 'Users',
            endpoint: '/users',
            sorts: { username: 'Username A-Z', newest: 'Newest members'},
        },
        reviews: {
            label: 'Reviews',
            endpoint: '/reviews',
            sorts: { newest: 'Newest', rating: 'Highest rating', lowest: 'Lowest rating'},
        },
    }
};

function Browse() {
    const [searchParams, setSearchParams] = useSearchParams();
    const tab = Object.hasOwn(TABS, searchParams.get('tab') ?? '') ? searchParams.get('tab') : 'titles';
    const config = TABS[tab];

    // input updates instantly, the URL waits for a typing pause
    const [text, setText] = useState(searchParams.get('q') ?? '');
    const debouncedText = useDebounce(text, 400);

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // change one or more URL params. Any filter change resets to page 1
    const updateParams = (changes) => {
        const next = new URLSearchParams(searchParams);
        for (const [key, value] of Object.entries(changes)) {
            if (value === '' || value == null) next.delete(key);
            else next.set(key, value);
        }
        if (!('page' in changes)) next.delete('page');
        setSearchParams(next);
    };

    // debounced text to the URL
    useEffect(() => {
        if ((searchParams.get('q') ?? '') !== debouncedText) updateParams({q: debouncedText});

    }, [debouncedText]);

    useEffect(() => {
        let ignore = false;
        const params = Object.fromEntries(searchParams);
        delete params.tab;

        setLoading(true);
        setError('');
        api.get(config.endpoint, { params })
            .then((res) => {
                if (!ignore) setData({tab, ...res.data});
            })
            .catch((err) => {
                if (!ignore) setError(err.response?.data?.message || 'Search failed.');
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });
        return () => {
            ignore = true;
        };
    }, [searchParams, config.endpoint, tab]);

    const switchTab = (key) => {
        // sort names differ per tab so this keeps only the search text
        setSearchParams(text ? {tab: key, q: text} : {tab: key});
    };

    return (
        <div className="page browse">
            <div className="tabs">
                {Object.entries(TABS).map(([key, t]) => (
                    <button key={key} className={key === tab ? 'tab active' : 'tab'} onClick={() => switchTab(key)}>
                        {t.label}
                    </button>
                ))}
            </div>
        <div className="filters">
        <input
          type="search"
          placeholder={`Search ${config.label.toLowerCase()}...`}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <select value={searchParams.get('sort') ?? ''} onChange={(e) => updateParams({ sort: e.target.value })}>
          <option value="">Default order</option>
          {Object.entries(config.sorts).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        {tab === 'titles' && (
          <select value={searchParams.get('type') ?? ''} onChange={(e) => updateParams({ type: e.target.value })}>
            <option value="">All types</option>
            <option value="book">Books</option>
            <option value="manga">Manga</option>
            <option value="comic">Comics</option>
          </select>
        )}

        {tab !== 'users' && (
          <select value={searchParams.get('minRating') ?? ''} onChange={(e) => updateParams({ minRating: e.target.value })}>
            <option value="">Any rating</option>
            {[4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}+ stars</option>)}
          </select>
        )}
        </div>

        {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {data?.tab === tab && (
        <>
          <p className="result-count">{data.total} result{data.total === 1 ? '' : 's'}</p>

          {tab === 'titles' && (
            <div className="media-grid">
              {data.results.map((item) => <MediaCard key={item._id} item={item} />)}
            </div>
          )}

          {tab === 'users' && (
            <ul className="user-list">
              {data.results.map((u) => (
                <li key={u._id}><Link to={`/u/${u.username}`}>{u.username}</Link></li>
              ))}
            </ul>
          )}

          {tab === 'reviews' && data.results.map((r) => <ReviewCard key={r._id} review={r} showTitle />)}

          <Pagination page={data.page} totalPages={data.totalPages} onChange={(p) => updateParams({ page: p })} />
        </>
      )}

      {tab === 'titles' && <OnlineLookup query={debouncedText} type={searchParams.get('type') ?? ''} />}
    </div>
    );
}
export default Browse;