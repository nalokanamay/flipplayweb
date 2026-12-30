import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';

export default function App() {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('library'); // 'library' | 'search' | 'add' | 'collection'
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [myCollection, setMyCollection] = useState([]);
  const [playingItem, setPlayingItem] = useState(null);

  // State Form Tambah Media Baru
  const [newType, setNewType] = useState('FILM'); // 'FILM' | 'MUSIK'
  const [newTitle, setNewTitle] = useState('');
  const [newCreator, setNewCreator] = useState('');
  const [newYear, setNewYear] = useState('2026');
  const [newDetail, setNewDetail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState('');

  const API_URL = 'http://localhost:8000/api.php';

  const fetchMedia = () => {
    setLoading(true);
    fetch(API_URL)
      .then(async (res) => {
        const text = await res.text();
        try {
          return JSON.parse(text);
        } catch (e) {
          throw new Error('Respon PHP bukan JSON: ' + text.slice(0, 120));
        }
      })
      .then((json) => {
        if (Array.isArray(json)) {
          setMediaList(json);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Gagal mengambil data:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleAddMedia = () => {
    if (!newTitle.trim() || !newCreator.trim() || !newDetail.trim()) {
      setFormMessage('⚠️ Harap isi semua kolom terlebih dahulu!');
      return;
    }

    setSubmitting(true);
    setFormMessage('');

    fetch(API_URL, {
      method: 'POST',
      body: JSON.stringify({
        type: newType,
        title: newTitle.trim(),
        creator: newCreator.trim(),
        year: parseInt(newYear, 10) || 2026,
        detail: newDetail.trim(),
      }),
    })
      .then(async (res) => {
        const text = await res.text();
        try {
          return JSON.parse(text);
        } catch (e) {
          throw new Error('Respon PHP bukan JSON: ' + text.slice(0, 120));
        }
      })
      .then((updatedList) => {
        if (updatedList.error) {
          setFormMessage('⚠️ ' + updatedList.error);
        } else if (Array.isArray(updatedList)) {
          setMediaList(updatedList);
          setNewTitle('');
          setNewCreator('');
          setNewYear('2026');
          setNewDetail('');
          setFormMessage('✅ Berhasil ditambahkan ke PHP OOP Library!');
          setTimeout(() => {
            setFormMessage('');
            setActiveTab('library');
          }, 900);
        } else {
          setFormMessage('⚠️ Format data tidak sesuai dari server.');
        }
        setSubmitting(false);
      })
      .catch((err) => {
        console.error('Detail error:', err);
        if (err.message.includes('Failed to fetch')) {
          setFormMessage('❌ Server PHP mati! Jalankan: php -S 0.0.0.0:8000 di folder flipplay-demo.');
        } else {
          setFormMessage('❌ ' + err.message);
        }
        setSubmitting(false);
      });
  };

  const toggleCollection = (item) => {
    const exists = myCollection.some((m) => m.id === item.id);
    if (exists) {
      setMyCollection(myCollection.filter((m) => m.id !== item.id));
    } else {
      setMyCollection([...myCollection, item]);
    }
  };

  const filteredLibrary = mediaList.filter((item) => {
    if (filterType === 'ALL') return true;
    return item.type === filterType;
  });

  const searchedMedia = mediaList.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.creator.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const featuredMedia = mediaList.length > 0 ? mediaList[0] : null;

  const renderHeroBanner = () => {
    if (!featuredMedia || filterType !== 'ALL') return null;
    const isSaved = myCollection.some((m) => m.id === featuredMedia.id);

    return (
      <View style={styles.heroCard}>
        <View style={styles.heroTagRow}>
          <Text style={styles.netflixN}>F</Text>
          <Text style={styles.heroSeriesText}>TERBARU DI FLIPPLAY</Text>
        </View>
        <Text style={styles.heroTitle}>{featuredMedia.title}</Text>
        <Text style={styles.heroMeta}>
          <Text style={styles.matchText}>{featuredMedia.rating}</Text> • {featuredMedia.year} •{' '}
          {featuredMedia.extra}
        </Text>

        <View style={styles.heroButtonRow}>
          <TouchableOpacity
            style={styles.playBtn}
            onPress={() => setPlayingItem(featuredMedia)}
          >
            <Text style={styles.playBtnText}>▶ Putar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.myListBtn}
            onPress={() => toggleCollection(featuredMedia)}
          >
            <Text style={styles.myListBtnText}>
              {isSaved ? '✓ Daftar Saya' : '+ Daftar Saya'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderMediaCard = ({ item }) => {
    const isSaved = myCollection.some((m) => m.id === item.id);
    const isFilm = item.type === 'FILM';

    return (
      <View style={styles.card}>
        <View style={[styles.posterBox, { backgroundColor: item.accent || '#E50914' }]}>
          <Text style={styles.posterIcon}>{isFilm ? '🎬' : '🎧'}</Text>
          <Text style={styles.posterType}>{item.type}</Text>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.topRow}>
            <Text style={styles.matchText}>{item.rating}</Text>
            <Text style={styles.yearText}>{item.year}</Text>
          </View>

          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.creator}>{item.creator}</Text>
          <Text style={styles.extra}>{item.extra}</Text>

          <View style={styles.cardActions}>
            <TouchableOpacity
              style={styles.miniPlayBtn}
              onPress={() => setPlayingItem(item)}
            >
              <Text style={styles.miniPlayText}>▶ Putar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.miniListBtn, isSaved && styles.miniListBtnActive]}
              onPress={() => toggleCollection(item)}
            >
              <Text style={styles.miniListText}>
                {isSaved ? '✓ Tersimpan' : '+ Koleksi'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      {/* Top Navbar */}
      <View style={styles.appBar}>
        <View style={styles.brandRow}>
          <Text style={styles.brandLogo}>FLIPPLAY</Text>
          <View style={styles.oopPill}>
            <Text style={styles.oopPillText}>PHP OOP</Text>
          </View>
        </View>
        <View style={styles.profileBadge}>
          <Text style={styles.profileText}>R</Text>
        </View>
      </View>

      {/* Now Playing Bar */}
      {playingItem && (
        <View style={styles.nowPlayingBar}>
          <View style={{ flex: 1 }}>
            <Text style={styles.nowPlayingLabel}>SEDANG MEMUTAR ({playingItem.type})</Text>
            <Text style={styles.nowPlayingTitle} numberOfLines={1}>
              {playingItem.oopInfo || `${playingItem.title} - ${playingItem.creator}`}
            </Text>
          </View>
          <TouchableOpacity onPress={() => setPlayingItem(null)}>
            <Text style={styles.closePlayer}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Main Content */}
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color="#E50914" style={{ marginTop: 60 }} />
        ) : activeTab === 'library' ? (
          <>
            <View style={styles.filterRow}>
              {['ALL', 'FILM', 'MUSIK'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.filterPill, filterType === type && styles.filterPillActive]}
                  onPress={() => setFilterType(type)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      filterType === type && styles.filterPillTextActive,
                    ]}
                  >
                    {type === 'ALL' ? 'Semua' : type === 'FILM' ? 'Film' : 'Musik'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <FlatList
              data={filteredLibrary}
              keyExtractor={(item) => item.id.toString()}
              ListHeaderComponent={renderHeroBanner}
              renderItem={renderMediaCard}
              contentContainerStyle={{ paddingBottom: 24 }}
              ListEmptyComponent={
                <Text style={styles.emptyText}>
                  Data kosong. Pastikan server PHP aktif di http://localhost:8000
                </Text>
              }
            />
          </>
        ) : activeTab === 'search' ? (
          <>
            <TextInput
              style={styles.searchInput}
              placeholder="Cari judul film, lagu, atau kreator..."
              placeholderTextColor="#808080"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <FlatList
              data={searchedMedia}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderMediaCard}
              ListEmptyComponent={
                <Text style={styles.emptyText}>Tidak ada hasil untuk "{searchQuery}".</Text>
              }
            />
          </>
        ) : activeTab === 'add' ? (
          <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
            <Text style={styles.sectionTitle}>Tambah Film / Musik Baru</Text>
            <Text style={styles.formSubtitle}>
              Data akan di-instansiasi ke class Movie / Music di PHP OOP dan disimpan ke katalog.
            </Text>

            <Text style={styles.label}>Jenis Media</Text>
            <View style={styles.typeSelectorRow}>
              <TouchableOpacity
                style={[styles.typeBtn, newType === 'FILM' && styles.typeBtnActive]}
                onPress={() => {
                  setNewType('FILM');
                  setNewDetail('');
                }}
              >
                <Text style={[styles.typeBtnText, newType === 'FILM' && styles.typeBtnTextActive]}>
                  🎬 Film (Class Movie)
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.typeBtn, newType === 'MUSIK' && styles.typeBtnActive]}
                onPress={() => {
                  setNewType('MUSIK');
                  setNewDetail('');
                }}
              >
                <Text style={[styles.typeBtnText, newType === 'MUSIK' && styles.typeBtnTextActive]}>
                  🎵 Musik (Class Music)
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>
              {newType === 'FILM' ? 'Judul Film' : 'Judul Lagu'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={newType === 'FILM' ? 'Contoh: Avengers: Endgame' : 'Contoh: Monokrom'}
              placeholderTextColor="#666666"
              value={newTitle}
              onChangeText={setNewTitle}
            />

            <Text style={styles.label}>
              {newType === 'FILM' ? 'Sutradara (Creator)' : 'Penyanyi / Band (Creator)'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={newType === 'FILM' ? 'Contoh: Anthony Russo' : 'Contoh: Tulus'}
              placeholderTextColor="#666666"
              value={newCreator}
              onChangeText={setNewCreator}
            />

            <Text style={styles.label}>Tahun Rilis</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: 2026"
              placeholderTextColor="#666666"
              keyboardType="numeric"
              value={newYear}
              onChangeText={setNewYear}
            />

            <Text style={styles.label}>
              {newType === 'FILM' ? 'Durasi (angka menit saja)' : 'Genre Musik'}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={newType === 'FILM' ? 'Contoh: 119' : 'Contoh: Pop / Jazz / Rock'}
              placeholderTextColor="#666666"
              keyboardType={newType === 'FILM' ? 'numeric' : 'default'}
              value={newDetail}
              onChangeText={setNewDetail}
            />

            {formMessage !== '' && <Text style={styles.formMsg}>{formMessage}</Text>}

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleAddMedia}
              disabled={submitting}
            >
              <Text style={styles.submitBtnText}>
                {submitting
                  ? 'Menyimpan...'
                  : `+ Simpan ${newType === 'FILM' ? 'Film' : 'Musik'} ke Katalog`}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Daftar Saya • Koleksi Raka</Text>
            <FlatList
              data={myCollection}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderMediaCard}
              ListEmptyComponent={
                <Text style={styles.emptyText}>
                  Daftar Saya masih kosong. Tekan "+ Koleksi" pada film atau musik favoritmu!
                </Text>
              }
            />
          </>
        )}
      </View>

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('library')}>
          <Text style={[styles.navIcon, activeTab === 'library' && styles.navActive]}>🏠</Text>
          <Text style={[styles.navLabel, activeTab === 'library' && styles.navActive]}>
            Beranda
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('search')}>
          <Text style={[styles.navIcon, activeTab === 'search' && styles.navActive]}>🔍</Text>
          <Text style={[styles.navLabel, activeTab === 'search' && styles.navActive]}>
            Cari
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('add')}>
          <Text style={[styles.navIcon, activeTab === 'add' && styles.navActive]}>➕</Text>
          <Text style={[styles.navLabel, activeTab === 'add' && styles.navActive]}>
            Tambah
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('collection')}>
          <Text style={[styles.navIcon, activeTab === 'collection' && styles.navActive]}>🎬</Text>
          <Text style={[styles.navLabel, activeTab === 'collection' && styles.navActive]}>
            Daftar ({myCollection.length})
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#141414' },
  appBar: {
    backgroundColor: '#000000',
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#262626',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandLogo: { color: '#E50914', fontSize: 24, fontWeight: '900', letterSpacing: 1.5 },
  oopPill: {
    backgroundColor: '#262626',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#404040',
  },
  oopPillText: { color: '#A3A3A3', fontSize: 10, fontWeight: 'bold' },
  profileBadge: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#E50914',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  nowPlayingBar: {
    backgroundColor: '#221F1F',
    borderBottomWidth: 2,
    borderBottomColor: '#E50914',
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nowPlayingLabel: { color: '#E50914', fontSize: 10, fontWeight: 'bold' },
  nowPlayingTitle: { color: '#FFFFFF', fontSize: 12, marginTop: 2 },
  closePlayer: { color: '#A3A3A3', fontSize: 16, paddingLeft: 12 },
  content: { flex: 1, paddingHorizontal: 16, paddingTop: 12 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#404040',
  },
  filterPillActive: { backgroundColor: '#FFFFFF', borderColor: '#FFFFFF' },
  filterPillText: { color: '#D4D4D4', fontSize: 12, fontWeight: '600' },
  filterPillTextActive: { color: '#000000', fontWeight: 'bold' },
  heroCard: {
    backgroundColor: '#1F1F1F',
    borderRadius: 12,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#333333',
  },
  heroTagRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  netflixN: { color: '#E50914', fontSize: 16, fontWeight: '900' },
  heroSeriesText: { color: '#A3A3A3', fontSize: 11, letterSpacing: 2, fontWeight: 'bold' },
  heroTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold', marginBottom: 6 },
  heroMeta: { color: '#D4D4D4', fontSize: 12, marginBottom: 16 },
  matchText: { color: '#46D369', fontWeight: 'bold', fontSize: 12 },
  heroButtonRow: { flexDirection: 'row', gap: 10 },
  playBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  playBtnText: { color: '#000000', fontWeight: 'bold', fontSize: 14 },
  myListBtn: {
    flex: 1,
    backgroundColor: '#333333',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  myListBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 14 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#1C1C1C',
    borderRadius: 10,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  posterBox: { width: 90, alignItems: 'center', justifyContent: 'center', padding: 8 },
  posterIcon: { fontSize: 28, marginBottom: 4 },
  posterType: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cardBody: { flex: 1, padding: 12, justifyContent: 'space-between' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  yearText: { color: '#A3A3A3', fontSize: 12 },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  creator: { color: '#D4D4D4', fontSize: 12, marginTop: 2 },
  extra: { color: '#808080', fontSize: 11, marginTop: 2, marginBottom: 10 },
  cardActions: { flexDirection: 'row', gap: 8 },
  miniPlayBtn: {
    backgroundColor: '#E50914',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 5,
  },
  miniPlayText: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
  miniListBtn: {
    backgroundColor: '#2E2E2E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 5,
  },
  miniListBtnActive: {
    backgroundColor: '#14532D',
    borderWidth: 1,
    borderColor: '#22C55E',
  },
  miniListText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  searchInput: {
    backgroundColor: '#262626',
    color: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 14,
  },
  sectionTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  formSubtitle: { color: '#A3A3A3', fontSize: 12, marginBottom: 16 },
  label: { color: '#D4D4D4', fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 10 },
  typeSelectorRow: { flexDirection: 'row', gap: 10, marginBottom: 4 },
  typeBtn: {
    flex: 1,
    backgroundColor: '#262626',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#404040',
  },
  typeBtnActive: { backgroundColor: '#E50914', borderColor: '#E50914' },
  typeBtnText: { color: '#A3A3A3', fontSize: 12, fontWeight: 'bold' },
  typeBtnTextActive: { color: '#FFFFFF' },
  input: {
    backgroundColor: '#262626',
    color: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#333333',
  },
  formMsg: { color: '#46D369', fontSize: 13, fontWeight: 'bold', marginTop: 14 },
  submitBtn: {
    backgroundColor: '#E50914',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold' },
  emptyText: { color: '#808080', textAlign: 'center', marginTop: 40, fontSize: 14 },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderTopColor: '#262626',
    paddingVertical: 10,
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  navIcon: { fontSize: 18, opacity: 0.5 },
  navLabel: { color: '#808080', fontSize: 11, marginTop: 3 },
  navActive: { color: '#FFFFFF', opacity: 1, fontWeight: 'bold' },
});