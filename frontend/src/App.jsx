import { useEffect, useState } from 'react'
import { Users, CalendarCheck, Flag } from 'lucide-react'
import {
  Routes,
  Route,
  NavLink,
  Link,
  Navigate,
  useParams,
  useSearchParams,
  useNavigate,
} from 'react-router-dom'
import { apiFetch } from './services/api'
import './App.css'

const navigation = [
  { label: 'Beranda', to: '/' },
  { label: 'Profil', to: '/profil' },
  { label: 'Pengurus', to: '/pengurus' },
  { label: 'Program', to: '/layanan' },
  { label: 'Berita', to: '/berita' },
  { label: 'Agenda', to: '/agenda' },
  { label: 'Pesan Masuk', to: '/kontak' },
]

function getItems(data) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  if (Array.isArray(data?.value)) return data.value
  if (data && typeof data === 'object') return [data]
  return []
}

function formatDate(value) {
  if (!value) return ''
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}


function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title

    let metaDescription = document.querySelector(
      'meta[name="description"]'
    )

    if (!metaDescription) {
      metaDescription = document.createElement('meta')
      metaDescription.name = 'description'
      document.head.appendChild(metaDescription)
    }

    metaDescription.content = description
  }, [title, description])
}

function Header({ profile }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      <div className="topbar">
        <div className="container topbar-inner">
          <span>{profile?.alamat || 'Pimpinan Ranting Muhammadiyah Palur Utara'}</span>
          {profile?.nomor_telepon && (
            <a href={`tel:${profile.nomor_telepon}`}>
              {profile.nomor_telepon}
            </a>
          )}
        </div>
      </div>

      <header className="site-header">
        <div className="container navbar">
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
            {profile?.logo ? (
              <img src={profile.logo} alt="Logo organisasi" className="brand-logo" />
            ) : (
              <span className="brand-mark">PRM</span>
            )}
            <span className="brand-copy">
              <strong>{profile?.nama_organisasi || 'PRM PALUR UTARA'}</strong>
              <small>{profile?.jenis_organisasi || 'Pimpinan Ranting Muhammadiyah'}</small>
            </span>
          </Link>

          <button
            className="menu-toggle"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>

          <nav className={menuOpen ? 'nav-menu open' : 'nav-menu'}>
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
    </>
  )
}

function SectionHeading({ eyebrow, title, link, linkText = 'Lihat selengkapnya' }) {
  return (
    <div className="section-heading">
      <div>
        <span className="section-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {link && <Link to={link}>{linkText} <span aria-hidden="true">→</span></Link>}
    </div>
  )
}

function LoadingState() {
  return <div className="state-message">Memuat data...</div>
}

function ErrorState({ message }) {
  return <div className="state-message error-message">{message}</div>
}

function EmptyState({ children = 'Belum ada data yang dapat ditampilkan.' }) {
  return <div className="state-message">{children}</div>
}



function HomePage({ profile, onProfileLoaded }) {
    usePageMeta(
    'Beranda | PRM Palur Utara',
    'Website Pimpinan Ranting Muhammadiyah Palur Utara. Informasi profil, program, berita, dan kegiatan organisasi.'
  )
  const [banner, setBanner] = useState(null)
  const [news, setNews] = useState([])
  const [gallery, setGallery] = useState([])
  const [agenda, setAgenda] = useState([])
  const [loading, setLoading] = useState(true)
  const [errors, setErrors] = useState({})
  const [selectedPhoto, setSelectedPhoto] = useState(null)

  useEffect(() => {
    let active = true

    async function loadHomeData() {
      setLoading(true)
      const endpoints = [
        ['profil', '/profil/'],
        ['banner', '/banner/'],
        ['berita', '/berita/'],
        ['galeri', '/galeri/'],
        ['agenda', '/agenda/?waktu=akan-datang'],
      ]

      const results = await Promise.allSettled(
        endpoints.map(([, endpoint]) => apiFetch(endpoint))
      )

      if (!active) return

      const nextErrors = {}

      results.forEach((result, index) => {
        const key = endpoints[index][0]

        if (result.status === 'rejected') {
          nextErrors[key] = 'Data belum dapat dimuat. Silakan coba lagi.'
          return
        }

        const data = result.value

        if (key === 'profil') {
          onProfileLoaded(data)
        } else if (key === 'banner') {
          setBanner(getItems(data)[0] || null)
        } else if (key === 'berita') {
          setNews(getItems(data).slice(0, 3))
        } else if (key === 'galeri') {
          setGallery(getItems(data).slice(0, 6))
        } else if (key === 'agenda') {
          setAgenda(getItems(data).slice(0, 3))
        }
      })

      setErrors(nextErrors)
      setLoading(false)
    }

    loadHomeData()

    return () => {
      active = false
    }
  }, [onProfileLoaded])

  const stats = [1, 2, 3].map((number) => ({
    label: profile?.[`statistik_${number}_label`],
    value: profile?.[`statistik_${number}_nilai`],
  }))

  return (
    <>
      <main>
        {/* HERO */}
        <section className="home-hero">
          <div className="container home-hero-grid">
            <div className="home-hero-copy">
              <span className="section-eyebrow">PIMPINAN RANTING MUHAMMADIYAH</span>
              <h1>{banner?.judul || profile?.nama_organisasi || 'PRM Palur Utara'}</h1>
              <p>
                {banner?.deskripsi || profile?.tagline || profile?.deskripsi || ''}
              </p>
              <Link to="/profil" className="button button-gold">
                Mengenal PRM <span aria-hidden="true">→</span>
              </Link>
            </div>

            <div className="home-hero-image">
              {banner?.gambar ? (
                <img src={banner.gambar} alt={banner.judul || 'Kegiatan PRM Palur Utara'} />
              ) : (
                <div className="image-placeholder">Foto PRM Palur Utara</div>
              )}
            </div>
          </div>
        </section>

        {/* TIGA ANGKA PENTING */}
<section className="home-stats">
  <div className="container home-stats-grid">
    {stats.map((stat, index) => {
      const icons = [Users, CalendarCheck, Flag]
      const Icon = icons[index] || Users

      return (
        <article className="home-stat-card" key={index}>
          <div className="home-stat-icon">
            <Icon size={30} strokeWidth={2} />
          </div>

          <div className="home-stat-content">
            <strong>{stat.value || '—'}</strong>
            <span className="home-stat-label">
              {stat.label || 'Data belum tersedia'}
            </span>
            <p>
              {[
              
              ][index] || ''}
            </p>
          </div>
        </article>
      )
    })}
  </div>
</section>

        {/* PROFIL */}
        <section className="home-profile section-space">
          <div className="container home-profile-grid">
            <div className="home-profile-copy">
              <span className="section-eyebrow">MENGENAL ORGANISASI</span>
              <h2>{profile?.nama_organisasi || 'PRM Palur Utara'}</h2>
              <p>{profile?.deskripsi || 'Informasi profil organisasi akan ditampilkan di bagian ini.'}</p>
              <Link to="/profil" className="text-link">
                Selengkapnya tentang kami →
              </Link>
            </div>
            <div className="home-profile-image">
              {gallery[0]?.gambar ? (
                <img src={gallery[0].gambar} alt={gallery[0].judul || 'Dokumentasi organisasi'} />
              ) : profile?.logo ? (
                <img src={profile.logo} alt="Logo PRM Palur Utara" />
              ) : (
                <div className="image-placeholder">PRM Palur Utara</div>
              )}
            </div>
          </div>
        </section>

        {/* BERITA */}
        <section className="home-news section-space">
          <div className="container">
            <SectionHeading
              eyebrow="KABAR ORGANISASI"
              title="Berita Terbaru"
              link="/berita"
              linkText="Semua berita"
            />

            {loading && !news.length ? (
              <LoadingState />
            ) : errors.berita ? (
              <ErrorState message={errors.berita} />
            ) : news.length ? (
              <div className="news-grid">
                {news.map((item) => (
                  <article className="news-card" key={item.id}>
                    <Link to={`/berita/${item.slug}`} className="news-image">
                      {item.foto_sampul ? (
                        <img src={item.foto_sampul} alt={item.judul} />
                      ) : (
                        <div className="image-placeholder">Berita PRM Palur Utara</div>
                      )}
                    </Link>
                    <div className="news-body">
                      <span className="card-date">{formatDate(item.tanggal)}</span>
                      <h3><Link to={`/berita/${item.slug}`}>{item.judul}</Link></h3>
                      <p>{item.ringkasan || ''}</p>
                      <Link to={`/berita/${item.slug}`} className="text-link">
                        Baca berita →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState>Belum ada berita yang dipublikasikan.</EmptyState>
            )}
          </div>
        </section>

        {/* GALERI */}
        <section className="home-gallery section-space">
          <div className="container">
            <SectionHeading eyebrow="REKAM KEGIATAN" title="Galeri Dokumentasi" />
            {loading && !gallery.length ? (
              <LoadingState />
            ) : errors.galeri ? (
              <ErrorState message={errors.galeri} />
            ) : gallery.length ? (
              <div className="gallery-grid">
                {gallery.map((photo) => (
                  <button
                    className="gallery-card"
                    key={photo.id}
                    type="button"
                    onClick={() => setSelectedPhoto(photo)}
                    aria-label={`Lihat foto ${photo.judul}`}
                  >
                    <img src={photo.gambar} alt={photo.judul} />
                    <span className="gallery-caption">
                      <strong>{photo.judul}</strong>
                      {photo.keterangan && <small>{photo.keterangan}</small>}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <EmptyState>Belum ada foto dokumentasi aktif.</EmptyState>
            )}
          </div>
        </section>

        {/* PENGUMUMAN DAN AGENDA */}
        <section className="home-information section-space">
          <div className="container home-information-grid">
            <div className="home-information-panel">
              <SectionHeading eyebrow="INFORMASI" title="Pengumuman" />
              {news.length ? (
                <div className="announcement-list">
                  {news.slice(0, 3).map((item) => (
                    <article key={item.id} className="announcement-item">
                      <span className="card-date">{formatDate(item.tanggal)}</span>
                      <h3><Link to={`/berita/${item.slug}`}>{item.judul}</Link></h3>
                      <p>{item.ringkasan || ''}</p>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState>Belum ada pengumuman.</EmptyState>
              )}
            </div>

            <div className="home-information-panel">
              <SectionHeading
                eyebrow="JADWAL KEGIATAN"
                title="Agenda Mendatang"
                link="/agenda"
                linkText="Semua agenda"
              />
              {loading && !agenda.length ? (
                <LoadingState />
              ) : errors.agenda ? (
                <ErrorState message={errors.agenda} />
              ) : agenda.length ? (
                <div className="agenda-list">
                  {agenda.map((item) => (
                    <article className="agenda-card" key={item.id}>
                      <div className="agenda-date">
                        <strong>{new Date(item.waktu_mulai).toLocaleDateString('id-ID', { day: '2-digit' })}</strong>
                        <span>{new Date(item.waktu_mulai).toLocaleDateString('id-ID', { month: 'short' })}</span>
                      </div>
                      <div className="agenda-info">
                        <h3>{item.nama}</h3>
                        <p>{formatDate(item.waktu_mulai)}</p>
                        {item.tempat && <span>{item.tempat}</span>}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState>Belum ada agenda mendatang.</EmptyState>
              )}
            </div>
          </div>
        </section>

        {/* KONTAK */}
        <section className="contact-banner">
          <div className="container contact-banner-inner">
            <div>
              <span className="section-eyebrow">HUBUNGI KAMI</span>
              <h2>Ingin menyampaikan pesan atau pertanyaan?</h2>
              <p>Silakan hubungi PRM Palur Utara melalui halaman kontak.</p>
            </div>
            <Link to="/kontak" className="button button-gold">
              Kirim Pesan →
            </Link>
          </div>
        </section>
      </main>

      {selectedPhoto && (
        <div className="lightbox" role="presentation" onClick={() => setSelectedPhoto(null)}>
          <button
            className="lightbox-close"
            type="button"
            onClick={() => setSelectedPhoto(null)}
            aria-label="Tutup foto"
          >
            ×
          </button>
          <div className="lightbox-content" onClick={(event) => event.stopPropagation()}>
            <img src={selectedPhoto.gambar} alt={selectedPhoto.judul} />
            <p>{selectedPhoto.judul}</p>
            {selectedPhoto.keterangan && <small>{selectedPhoto.keterangan}</small>}
          </div>
        </div>
      )}
    </>
  )
}


function DataPage({ title, endpoint, renderItem, metaTitle, metaDescription }) {
    usePageMeta(
    metaTitle || `${title} | PRM Palur Utara`,
    metaDescription ||
      `Informasi ${title.toLowerCase()} Pimpinan Ranting Muhammadiyah Palur Utara.`
  )
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    apiFetch(endpoint)
      .then((data) => {
        if (active) setItems(getItems(data))
      })
      .catch(() => {
        if (active) setError('Data belum dapat dimuat. Silakan coba lagi.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [endpoint])

  return (
    <main className="inner-page">
      <div className="page-heading">
        <div className="container">
          <span className="section-eyebrow">PRM PALUR UTARA</span>
          <h1>{title}</h1>
        </div>
      </div>
      <div className="container page-content">
        {loading ? <LoadingState /> : error ? <ErrorState message={error} /> :
          items.length ? (
            <div className={`data-grid ${
                title === 'Profil Organisasi'
                  ? 'profil-data-grid'
                  : title === 'Program'
                    ? 'program-data-grid'
                    : ''
              }`}>
        
              {items.map((item) => (
                <article className="data-card" key={item.id}>
                  {renderItem(item)}
                </article>
              ))}
            </div>
          ) : <EmptyState />}
      </div>
    </main>
  )
}


function BeritaPage() {
  const [searchParams, setSearchParams] = useSearchParams()
    usePageMeta(
    'Berita | PRM Palur Utara',
    'Informasi dan berita kegiatan Pimpinan Ranting Muhammadiyah Palur Utara.'
  )
  const keyword = searchParams.get('q') || ''
  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1)


const [searchState, setSearchState] = useState({
  keyword,
  value: keyword,
})

const searchInput =
  searchState.keyword === keyword
    ? searchState.value
    : keyword

const [items, setItems] = useState([])
const [count, setCount] = useState(0)
const [next, setNext] = useState(null)
const [previous, setPrevious] = useState(null)
const [loading, setLoading] = useState(true)
const [error, setError] = useState('')

useEffect(() => {
  let active = true

  const query = new URLSearchParams()
  query.set('page', currentPage)

  if (keyword.trim()) {
    query.set('search', keyword.trim())
  }

  Promise.resolve()
    .then(() => {
      if (!active) return null

      setLoading(true)
      setError('')

      return apiFetch(`/berita/?${query.toString()}`)
    })
    .then((data) => {
      if (!active || !data) return

      setItems(getItems(data))
      setCount(data.count || 0)
      setNext(data.next)
      setPrevious(data.previous)
    })
    .catch(() => {
      if (!active) return

      setItems([])
      setCount(0)
      setNext(null)
      setPrevious(null)

      if (currentPage > 1) {
        setError('')
      } else {
        setError('Berita belum dapat dimuat. Silakan coba lagi.')
      }
    })
    .finally(() => {
      if (active) setLoading(false)
    })

  return () => {
    active = false
  }
}, [keyword, currentPage])


  function handleSearch(event) {
    event.preventDefault()

    const params = {}
    if (searchInput.trim()) params.q = searchInput.trim()

    setSearchParams(params)
  }

  function changePage(page) {
    const params = {}
    if (keyword) params.q = keyword
    params.page = String(page)

    setSearchParams(params)
  }

  return (
    <main className="inner-page">
      <div className="page-heading">
        <div className="container">
          <span className="section-eyebrow">PRM PALUR UTARA</span>
          <h1>Berita</h1>
        </div>
      </div>

      <div className="container page-content">
        <form className="berita-search" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Cari berita..."
            value={searchInput}
            onChange={(event) =>
              setSearchState({
                keyword,
                value: event.target.value,
              })
            }
            aria-label="Cari berita"
          />
          <button type="submit">Cari</button>
        </form>

        {!loading && !error && (
          <p className="berita-count">
            Menampilkan {items.length} dari {count} berita
          </p>
        )}

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} />
        ) : items.length ? (
          <>
            <div className="data-grid berita-data-grid">
              {items.map((item) => (
                <article className="data-card" key={item.id}>
                  {item.foto_sampul && (
                    <img src={item.foto_sampul} alt={item.judul} />
                  )}
                  <small>{formatDate(item.tanggal)}</small>
                  <h2>
                    <Link to={`/berita/${item.slug}`}>
                      {item.judul}
                    </Link>
                  </h2>
                  <p>{item.ringkasan}</p>
                  <Link to={`/berita/${item.slug}`}>
                    Baca selengkapnya
                  </Link>
                </article>
              ))}
            </div>

            <div className="berita-pagination">
              <button
                type="button"
                onClick={() => changePage(currentPage - 1)}
                disabled={!previous}
              >
                Sebelumnya
              </button>

              <span>Halaman {currentPage}</span>

              <button
                type="button"
                onClick={() => changePage(currentPage + 1)}
                disabled={!next}
              >
                Selanjutnya
              </button>
            </div>
          </>
        ) : (
          <EmptyState />
        )}
      </div>
    </main>
  )
}


function BeritaDetailPage() {
  const { slug } = useParams()
  const [berita, setBerita] = useState(null)
  const [beritaLain, setBeritaLain] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

    usePageMeta(
    berita?.judul
      ? `${berita.judul} | PRM Palur Utara`
      : 'Detail Berita | PRM Palur Utara',
    berita?.ringkasan ||
      'Informasi kegiatan Pimpinan Ranting Muhammadiyah Palur Utara.'
  )

    useEffect(() => {
      let active = true

      Promise.resolve().then(() => {
        if (!active) return

        setLoading(true)
        setError('')
        setBerita(null)

        return apiFetch(`/berita/${slug}/`)
          .then((data) => {
            if (active) setBerita(data)
          })
          .catch(() => {
            if (active) setError('Berita tidak ditemukan atau gagal dimuat.')
          })
          .finally(() => {
            if (active) setLoading(false)
          })
      })

      return () => {
        active = false
      }
    }, [slug])

  useEffect(() => {
    let active = true

    apiFetch('/berita/')
      .then((data) => {
        if (active) {
          setBeritaLain(
            getItems(data).filter((item) => item.slug !== slug).slice(0, 3)
          )
        }
      })
      .catch(() => {
        if (active) setBeritaLain([])
      })

    return () => {
      active = false
    }
  }, [slug])

  return (
    <main className="inner-page">
      {loading ? (
        <div className="container page-content">
          <LoadingState />
        </div>
            ) : error || !berita ? (
        <NotFoundPage />
      ) : (
        <div className="container page-content berita-detail">
          <Link to="/berita" className="berita-back">
            ← Kembali ke berita
          </Link>

          <article className="berita-detail-article">
            {berita.foto_sampul && (
              <img
                className="berita-detail-image"
                src={berita.foto_sampul}
                alt={berita.judul}
              />
            )}

            <small>{formatDate(berita.tanggal)}</small>
            <h1>{berita.judul}</h1>

            <div className="berita-detail-content">
              {(berita.isi || '').split('\n').filter(Boolean).map((paragraf, index) => (
                <p key={index}>{paragraf}</p>
              ))}
            </div>
          </article>

          {beritaLain.length > 0 && (
            <section className="berita-lain">
              <h2>Berita Lainnya</h2>
              <div className="data-grid">
                {beritaLain.map((item) => (
                  <article className="data-card" key={item.id}>
                    {item.foto_sampul && (
                      <img src={item.foto_sampul} alt={item.judul} />
                    )}
                    <small>{formatDate(item.tanggal)}</small>
                    <h3>
                      <Link to={`/berita/${item.slug}`}>{item.judul}</Link>
                    </h3>
                    <p>{item.ringkasan}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  )
}

function ProgramDetailPage() {
  const { slug } = useParams()
  const [program, setProgram] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  usePageMeta(
    program?.nama
      ? `${program.nama} | PRM Palur Utara`
      : 'Detail Program | PRM Palur Utara',
    program?.ringkasan ||
      'Informasi program Pimpinan Ranting Muhammadiyah Palur Utara.'
  )

  useEffect(() => {
  let active = true

  Promise.resolve().then(() => {
    if (!active) return

    setLoading(true)
    setError('')
    setProgram(null)

    return apiFetch(`/layanan/${slug}/`)
      .then((data) => {
        if (active) setProgram(data)
      })
      .catch(() => {
        if (active) setError('Program tidak ditemukan atau gagal dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
  })

  return () => {
    active = false
  }
}, [slug])

  if (loading) {
    return (
      <main className="inner-page">
        <div className="container page-content">
          <LoadingState />
        </div>
      </main>
    )
  }

  if (error || !program) {
    return <NotFoundPage />
  }

  return (
    <main className="inner-page">
      <div className="container page-content berita-detail">
        <Link to="/layanan" className="berita-back">
          Kembali ke daftar program
        </Link>

        <article className="berita-detail-article">
          {program.gambar && (
            <img
              src={program.gambar}
              alt={program.nama}
              className="berita-detail-image"
            />
          )}

          <h1>{program.nama}</h1>
          <p className="berita-detail-content">{program.ringkasan}</p>
          <p className="berita-detail-content">{program.deskripsi}</p>
        </article>
      </div>
    </main>
  )
}

function AgendaPage() {
  const [agendas, setAgendas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  usePageMeta(
    'Agenda | PRM Palur Utara',
    'Informasi agenda kegiatan yang akan datang dan sudah terlaksana di PRM Palur Utara.'
  )

  useEffect(() => {
    let active = true

    apiFetch('/agenda/')
      .then((data) => {
        if (active) {
          setAgendas(
            getItems(data).sort(
              (a, b) =>
                new Date(a.waktu_mulai) - new Date(b.waktu_mulai)
            )
          )
        }
      })
      .catch(() => {
        if (active) {
          setError('Agenda belum dapat dimuat. Silakan coba lagi.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const sekarang = new Date()

  const agendaAkanDatang = agendas.filter(
    (item) => new Date(item.waktu_mulai) >= sekarang
  )

  const agendaTerlaksana = agendas
  .filter((item) => new Date(item.waktu_mulai) < sekarang)
  .reverse()
  .sort((a, b) => {
    const aTarling = a.nama.toLowerCase().includes('tarling')
    const bTarling = b.nama.toLowerCase().includes('tarling')

    return Number(aTarling) - Number(bTarling)
  })

  const renderAgenda = (items, pesanKosong) => (
    items.length ? (
      <div className="agenda-list">
        {items.map((item) => (
          <article className="agenda-card" key={item.id}>
            {item.foto && (
              <img src={item.foto} alt={item.nama} />
            )}
            <div className="agenda-info">
              <h3>{item.nama}</h3>
              <p>{formatDate(item.waktu_mulai)}</p>
              <p>
                {new Date(item.waktu_mulai).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })} WIB
              </p>
              {item.tempat && <span>{item.tempat}</span>}
              {item.deskripsi && <p>{item.deskripsi}</p>}
            </div>
          </article>
        ))}
      </div>
    ) : (
      <EmptyState>{pesanKosong}</EmptyState>
    )
  )

  return (
    <main className="inner-page agenda-page">
      <div className="page-heading">
        <div className="container">
          <span className="section-eyebrow">PRM PALUR UTARA</span>
          <h1>Agenda Kegiatan</h1>
        </div>
      </div>

      <div className="container page-content">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} />
        ) : (
          <>
            <section className="agenda-section">
              <h2>Agenda Akan Datang</h2>
              {renderAgenda(
                agendaAkanDatang,
                'Belum ada agenda mendatang.'
              )}
            </section>

            <section className="agenda-section">
              <h2>Agenda Sudah Terlaksana</h2>
              {renderAgenda(
                agendaTerlaksana,
                'Belum ada agenda yang terlaksana.'
              )}
            </section>
          </>
        )}
      </div>
    </main>
  )
}


function KontakPage() {
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({
    nama: '',
    email: '',
    subjek: '',
    pesan: '',
  })
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  usePageMeta(
    'Kontak | PRM Palur Utara',
    'Hubungi Pimpinan Ranting Muhammadiyah Palur Utara melalui formulir kontak.'
  )

  useEffect(() => {
    apiFetch('/profil/')
      .then((data) => setProfile(getItems(data)[0] || null))
      .catch((error) => console.error('Gagal mengambil profil:', error))
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setErrors((current) => ({
      ...current,
      [name]: '',
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrors({})
    setSuccess('')
    setLoading(true)

    try {
      await apiFetch('/pesan/', {
        method: 'POST',
        body: JSON.stringify(form),
      })

      setForm({
        nama: '',
        email: '',
        subjek: '',
        pesan: '',
      })
      setSuccess('Pesan berhasil dikirim. Terima kasih telah menghubungi kami!')
    } catch (error) {
      if (error.data && typeof error.data === 'object') {
        setErrors(error.data)
      } else {
        setErrors({
          umum: error.message || 'Pesan gagal dikirim. Silakan coba lagi.',
        })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="inner-page kontak-page">
      <div className="page-heading">
        <div className="container">
          <span className="section-eyebrow">PRM PALUR UTARA</span>
          <h1>Hubungi Kami</h1>
        </div>
      </div>

      <div className="container page-content kontak-layout">
        <section className="kontak-info">
          <h2>Informasi Kontak</h2>
          <p>
            Silakan hubungi Pimpinan Ranting Muhammadiyah Palur Utara
            melalui informasi berikut.
          </p>

          <h3>Alamat</h3>
          <p>
            {profile?.alamat || 'Informasi alamat belum tersedia.'}
          </p>

          <h3>Nomor Telepon</h3>
          <p>
            {profile?.nomor_telepon ? (
              <a href={`tel:${profile.nomor_telepon}`}>
                {profile.nomor_telepon}
              </a>
            ) : (
              'Informasi nomor telepon belum tersedia.'
            )}
          </p>

          <h3>Jam Layanan</h3>
          <p>Informasi jam layanan belum tersedia.</p>
        </section>

        <section className="kontak-form-section">
          <h2>Kirim Pesan</h2>
          <p>Isi formulir berikut untuk mengirim pesan kepada kami.</p>

          {success && (
            <p className="kontak-success" role="status">
              {success}
            </p>
          )}

          {errors.umum && (
            <p className="kontak-error" role="alert">
              {errors.umum}
            </p>
          )}

          <form className="kontak-form" onSubmit={handleSubmit}>
            <label htmlFor="kontak-nama">Nama</label>
            <input
              id="kontak-nama"
              name="nama"
              value={form.nama}
              onChange={handleChange}
              required
            />
            {errors.nama && <p className="kontak-error">{errors.nama}</p>}

            <label htmlFor="kontak-email">Email</label>
            <input
              id="kontak-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
            />
            {errors.email && <p className="kontak-error">{errors.email}</p>}

            <label htmlFor="kontak-subjek">Subjek</label>
            <input
              id="kontak-subjek"
              name="subjek"
              value={form.subjek}
              onChange={handleChange}
              required
            />
            {errors.subjek && <p className="kontak-error">{errors.subjek}</p>}

            <label htmlFor="kontak-pesan">Pesan</label>
            <textarea
              id="kontak-pesan"
              name="pesan"
              rows="5"
              value={form.pesan}
              onChange={handleChange}
              required
            />
            {errors.pesan && <p className="kontak-error">{errors.pesan}</p>}

            <button type="submit" disabled={loading}>
              {loading ? 'Mengirim...' : 'Kirim Pesan'}
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}


function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await apiFetch('/auth/token/', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })

      sessionStorage.setItem('accessToken', data.access)
      sessionStorage.setItem('refreshToken', data.refresh)

      window.location.href = '/kelola'
    } catch (err) {
      setError(
        err.data?.detail || 'Username atau password tidak sesuai.'
      )
    } finally {
      setLoading(false)
    }
  }

  usePageMeta(
    'Masuk Admin | PRM Palur Utara',
    'Halaman login administrator PRM Palur Utara.'
  )

  return (
    <main className="inner-page login-page">
      <div className="page-heading">
        <div className="container">
          <span className="section-eyebrow">AREA PENGELOLA</span>
          <h1>Masuk Admin</h1>
        </div>
      </div>

      <div className="container page-content">
        <section className="login-card">
          <h2>Login Administrator</h2>
          <p>Masukkan akun administrator untuk melanjutkan.</p>

          {error && (
            <p className="kontak-error" role="alert">{error}</p>
          )}

          <form className="kontak-form" onSubmit={handleSubmit}>
            <label htmlFor="admin-username">Username</label>
            <input
              id="admin-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              required
            />

            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Memeriksa...' : 'Masuk'}
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}


function AdminDashboard() {
  const navigate = useNavigate()

  function handleLogout() {
    const yakin = window.confirm('Yakin ingin keluar dari dashboard?')

    if (!yakin) return

    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('refreshToken')

    navigate('/masuk', { replace: true })
  }

  const [berita, setBerita] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const [pesanMasuk, setPesanMasuk] = useState([])
  const [pesanLoading, setPesanLoading] = useState(true)
  const [pesanError, setPesanError] = useState('')
  const [pesanTerpilih, setPesanTerpilih] = useState(null)
  const [memperbaruiPesan, setMemperbaruiPesan] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('semua')
  const [currentPage, setCurrentPage] = useState(1)

  const pageSize = 5

  const filteredBerita = berita.filter((item) => {
    const cocokJudul = (item.judul || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())

    const cocokStatus =
      statusFilter === 'semua' || item.status === statusFilter

    return cocokJudul && cocokStatus
  })

  const totalPages = Math.ceil(filteredBerita.length / pageSize)

  const paginatedBerita = filteredBerita.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  const jumlahBelumDibaca = pesanMasuk.filter(
    (item) => !item.sudah_dibaca
  ).length

  const [form, setForm] = useState({
    judul: '',
    ringkasan: '',
    isi: '',
    tanggal: '',
    status: 'draft',
    foto_sampul: null,
  })

  usePageMeta(
    'Kelola Website | PRM Palur Utara',
    'Dashboard pengelolaan berita dan pesan PRM Palur Utara.'
  )

  async function loadBerita() {
    setLoading(true)
    setError('')

    try {
      const token = sessionStorage.getItem('accessToken')
      const data = await apiFetch('/kelola/berita/', { token })
      setBerita(getItems(data))
    } catch (err) {
      setError(err.data?.detail || err.message || 'Gagal memuat daftar berita.')
    } finally {
      setLoading(false)
    }
  }

  async function loadPesanMasuk() {
    setPesanLoading(true)
    setPesanError('')

    try {
      const token = sessionStorage.getItem('accessToken')
      const data = await apiFetch('/kelola/pesan/', { token })
      setPesanMasuk(getItems(data))
    } catch (err) {
      setPesanError(
        err.data?.detail || err.message || 'Gagal memuat pesan masuk.'
      )
    } finally {
      setPesanLoading(false)
    }
  }

  useEffect(() => {
  let active = true

  Promise.resolve().then(() => {
    if (!active) return

    loadBerita()
    loadPesanMasuk()
  })

  return () => {
    active = false
  }
}, [])

  function resetForm() {
    setForm({
      judul: '',
      ringkasan: '',
      isi: '',
      tanggal: '',
      status: 'draft',
      foto_sampul: null,
    })
    setEditing(null)
    setFormOpen(false)
  }

  function handleChange(event) {
    const { name, value, files } = event.target

    setForm((current) => ({
      ...current,
      [name]: files ? files[0] : value,
    }))
  }

  function startEdit(item) {
    setEditing(item)
    setForm({
      judul: item.judul || '',
      ringkasan: item.ringkasan || '',
      isi: item.isi || '',
      tanggal: item.tanggal || '',
      status: item.status || 'draft',
      foto_sampul: null,
    })
    setFormOpen(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const token = sessionStorage.getItem('accessToken')
    const formData = new FormData()

    formData.append('judul', form.judul)
    formData.append('ringkasan', form.ringkasan)
    formData.append('isi', form.isi)
    formData.append('tanggal', form.tanggal)
    formData.append('status', form.status)

    if (form.foto_sampul) {
      formData.append('foto_sampul', form.foto_sampul)
    }

    try {
      await apiFetch(
        editing
          ? `/kelola/berita/${editing.slug}/`
          : '/kelola/berita/',
        {
          method: editing ? 'PATCH' : 'POST',
          token,
          body: formData,
        }
      )

      resetForm()
      await loadBerita()
    } catch (err) {
      const details = err.data

      if (details && typeof details === 'object') {
        const messages = Object.entries(details)
          .map(([field, value]) =>
            `${field}: ${Array.isArray(value) ? value.join(', ') : value}`
          )
          .join(' | ')

        setError(messages || 'Gagal menyimpan berita.')
      } else {
        setError(err.message || 'Gagal menyimpan berita.')
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus berita "${item.judul}"?`
    )

    if (!confirmed) return

    try {
      const token = sessionStorage.getItem('accessToken')

      await apiFetch(`/kelola/berita/${item.slug}/`, {
        method: 'DELETE',
        token,
      })

      await loadBerita()
    } catch (err) {
      setError(err.message || 'Gagal menghapus berita.')
    }
  }

  async function handleTandaiDibaca(item) {
    if (item.sudah_dibaca) return

    setMemperbaruiPesan(true)
    setPesanError('')

    try {
      const token = sessionStorage.getItem('accessToken')

      await apiFetch(`/kelola/pesan/${item.id}/`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          sudah_dibaca: true,
        }),
      })

      setPesanMasuk((current) =>
        current.map((pesan) =>
          pesan.id === item.id
            ? { ...pesan, sudah_dibaca: true }
            : pesan
        )
      )

      setPesanTerpilih((current) =>
        current?.id === item.id
          ? { ...current, sudah_dibaca: true }
          : current
      )
    } catch (err) {
      setPesanError(err.message || 'Gagal memperbarui status pesan.')
    } finally {
      setMemperbaruiPesan(false)
    }
  }

  async function handleHapusPesan(item) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus pesan dari ${item.nama}?`
    )

    if (!confirmed) return

    setMemperbaruiPesan(true)
    setPesanError('')

    try {
      const token = sessionStorage.getItem('accessToken')

      await apiFetch(`/kelola/pesan/${item.id}/`, {
        method: 'DELETE',
        token,
      })

      setPesanMasuk((current) =>
        current.filter((pesan) => pesan.id !== item.id)
      )

      if (pesanTerpilih?.id === item.id) {
        setPesanTerpilih(null)
      }
    } catch (err) {
      setPesanError(err.message || 'Gagal menghapus pesan.')
    } finally {
      setMemperbaruiPesan(false)
    }
  }

  return (
    <main className="inner-page">
        <div className="page-heading">
        <div className="container admin-heading">
          <div>
            <span className="section-eyebrow">PRM PALUR UTARA</span>
            <h1>Kelola Website</h1>
          </div>

          <button
            type="button"
            className="button button-secondary"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>

      <div className="container page-content">

        {/* KELOLA BERITA */}
        <div className="admin-heading">
          <div>
            <h2>Kelola Berita</h2>
            <p>Daftar berita, termasuk berita yang masih berupa draft.</p>
          </div>

          <button
            type="button"
            className="button button-primary"
            onClick={() => {
              resetForm()
              setFormOpen(true)
            }}
          >
            + Tambah Berita
          </button>
        </div>

        {formOpen && (
          <form className="admin-form" onSubmit={handleSubmit}>
            <h3>{editing ? 'Edit Berita' : 'Tambah Berita'}</h3>

            <label htmlFor="berita-judul">Judul</label>
            <input
              id="berita-judul"
              name="judul"
              value={form.judul}
              onChange={handleChange}
              required
            />

            <label htmlFor="berita-ringkasan">Ringkasan</label>
            <textarea
              id="berita-ringkasan"
              name="ringkasan"
              value={form.ringkasan}
              onChange={handleChange}
              rows="3"
            />

            <label htmlFor="berita-isi">Isi Berita</label>
            <textarea
              id="berita-isi"
              name="isi"
              value={form.isi}
              onChange={handleChange}
              rows="7"
            />

            <label htmlFor="berita-tanggal">Tanggal</label>
            <input
              id="berita-tanggal"
              type="date"
              name="tanggal"
              value={form.tanggal}
              onChange={handleChange}
              required
            />

            <label htmlFor="berita-status">Status</label>
            <select
              id="berita-status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>

            <label htmlFor="berita-foto">Foto Sampul</label>

            {editing?.foto_sampul && (
              <div className="admin-image-preview">
                <p>Foto sampul saat ini:</p>
                <img
                  src={editing.foto_sampul}
                  alt={`Foto sampul ${editing.judul}`}
                />
              </div>
            )}

            <input
              id="berita-foto"
              type="file"
              name="foto_sampul"
              accept="image/*"
              onChange={handleChange}
            />

            <div className="admin-form-actions">
              <button
                type="submit"
                className="button button-primary"
                disabled={saving}
              >
                {saving ? 'Menyimpan...' : 'Simpan Berita'}
              </button>

              <button
                type="button"
                className="button button-secondary"
                onClick={resetForm}
                disabled={saving}
              >
                Batal
              </button>
            </div>
          </form>
        )}

        {error && <p role="alert">{error}</p>}

        {!loading && berita.length > 0 && (
          <div className="admin-filters">
            <input
              type="search"
              placeholder="Cari judul berita..."
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value)
                setCurrentPage(1)
              }}
              aria-label="Cari judul berita"
            />

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value)
                setCurrentPage(1)
              }}
              aria-label="Filter status berita"
            >
              <option value="semua">Semua Status</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
        )}

        {loading && <p>Memuat daftar berita...</p>}

        {!loading && berita.length === 0 && (
          <p>Belum ada berita.</p>
        )}

        {!loading && berita.length > 0 && filteredBerita.length === 0 && (
          <p>Berita yang dicari tidak ditemukan.</p>
        )}

        {!loading && filteredBerita.length > 0 && (
          <>
            <p>
              Menampilkan {paginatedBerita.length} dari {filteredBerita.length} berita.
            </p>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Judul</th>
                    <th>Tanggal</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedBerita.map((item) => (
                    <tr key={item.id}>
                      <td>{item.judul}</td>
                      <td>{formatDate(item.tanggal)}</td>
                      <td>
                        {item.status === 'published' ? 'Published' : 'Draft'}
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="admin-pagination">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                >
                  Sebelumnya
                </button>

                <span>
                  Halaman {currentPage} dari {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  Berikutnya
                </button>
              </div>
            )}
          </>
        )}

        {/* PESAN MASUK */}
        <section className="admin-messages">
          <div className="admin-heading">
            <div>
              <h2>Pesan Masuk</h2>
              <p>
                {jumlahBelumDibaca} pesan belum dibaca dari{' '}
                {pesanMasuk.length} pesan.
              </p>
            </div>

            <button
              type="button"
              className="button button-secondary"
              onClick={loadPesanMasuk}
              disabled={pesanLoading}
            >
              {pesanLoading ? 'Memuat...' : 'Muat Ulang'}
            </button>
          </div>

          {pesanError && (
            <p role="alert">{pesanError}</p>
          )}

          {pesanLoading && (
            <p>Memuat pesan masuk...</p>
          )}

          {!pesanLoading && pesanMasuk.length === 0 && (
            <p>Belum ada pesan masuk.</p>
          )}

          {!pesanLoading && pesanMasuk.length > 0 && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Nama</th>
                    <th>Subjek</th>
                    <th>Tanggal</th>
                    <th>Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {pesanMasuk.map((item) => (
                    <tr
                      key={item.id}
                      className={!item.sudah_dibaca ? 'message-unread' : ''}
                    >
                      <td>
                        {!item.sudah_dibaca
                          ? 'Belum dibaca'
                          : 'Sudah dibaca'}
                      </td>
                      <td>{item.nama}</td>
                      <td>{item.subjek}</td>
                      <td>{formatDate(item.tanggal_kirim)}</td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            onClick={() => setPesanTerpilih(item)}
                          >
                            Detail
                          </button>

                          <button
                            type="button"
                            onClick={() => handleTandaiDibaca(item)}
                            disabled={item.sudah_dibaca || memperbaruiPesan}
                          >
                            Tandai dibaca
                          </button>

                          <button
                            type="button"
                            onClick={() => handleHapusPesan(item)}
                            disabled={memperbaruiPesan}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pesanTerpilih && (
            <div className="admin-form message-detail">
              <h3>Detail Pesan</h3>

              <p>
                <strong>Nama:</strong> {pesanTerpilih.nama}
              </p>

              <p>
                <strong>Email:</strong>{' '}
                <a href={`mailto:${pesanTerpilih.email}`}>
                  {pesanTerpilih.email}
                </a>
              </p>

              <p>
                <strong>Subjek:</strong> {pesanTerpilih.subjek}
              </p>

              <p>
                <strong>Tanggal kirim:</strong>{' '}
                {formatDate(pesanTerpilih.tanggal_kirim)}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                {pesanTerpilih.sudah_dibaca
                  ? 'Sudah dibaca'
                  : 'Belum dibaca'}
              </p>

              <div>
                <strong>Isi pesan:</strong>
                <p className="message-content">
                  {pesanTerpilih.pesan}
                </p>
              </div>

              <div className="admin-form-actions">
                {!pesanTerpilih.sudah_dibaca && (
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => handleTandaiDibaca(pesanTerpilih)}
                    disabled={memperbaruiPesan}
                  >
                    {memperbaruiPesan
                      ? 'Memperbarui...'
                      : 'Tandai Sudah Dibaca'}
                  </button>
                )}

                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => setPesanTerpilih(null)}
                >
                  Tutup Detail
                </button>
              </div>
            </div>
          )}
        </section>

      </div>
    </main>
  )
}



function NotFoundPage() {
  usePageMeta(
    '404 - Halaman Tidak Ditemukan | PRM Palur Utara',
    'Halaman yang kamu cari tidak ditemukan di website PRM Palur Utara.'
  )

  return (
    <main className="inner-page not-found-page">
      <div className="container page-content">
        <div className="not-found-content">
          <span className="not-found-code">404</span>
          <h1>Halaman Tidak Ditemukan</h1>
          <p>
            Maaf, halaman yang kamu cari tidak tersedia atau sudah dipindahkan.
          </p>
          <Link to="/" className="button button-primary">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  )
}

function Footer({ profile }) {
  const [links, setLinks] = useState([])

  useEffect(() => {
    let active = true
    apiFetch('/tautan/')
      .then((data) => {
        if (active) setLinks(getItems(data))
      })
      .catch(() => {
        if (active) setLinks([])
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <div className="footer-brand-row">
            <img
              src="https://commons.wikimedia.org/wiki/Special:Redirect/file/Muhammadiyah.svg"
              alt="Logo Muhammadiyah"
              className="footer-logo"
            />
            <div className="footer-brand-info">
              <h3>{profile?.nama_organisasi || 'PRM Palur Utara'}</h3>
              <p>{profile?.jenis_organisasi || 'Pimpinan Ranting Muhammadiyah'}</p>
              {profile?.alamat && <p>{profile.alamat}</p>}
              <p className="footer-attribution">
                Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis,
                via Wikimedia Commons, lisensi CC BY-SA 4.0.
              </p>
            </div>
          </div>
        </div>

        <div>
          <h3>Hubungi Kami</h3>
          {profile?.nomor_telepon && <p>{profile.nomor_telepon}</p>}
          {profile?.email && (
            <p>
              <a
                href={`mailto:${profile.email}`}
                className="footer-email"
              >
                {profile.email}
              </a>
            </p>
          )}
          

        </div>

        <div>
          <h3>Tautan Terkait</h3>
          {links.length ? (
            <ul className="footer-links">
              {links.map((item) => (
                <li key={item.id}>
                  <a href={item.url} target="_blank" rel="noreferrer">{item.nama}</a>
                </li>
              ))}
            </ul>
          ) : (
            <p>Tautan terkait belum tersedia.</p>
          )}
        </div>
      </div>

      <div className="footer-disclaimer">
        <div className="container">
          <p>
            Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis
            Framework, bukan website resmi PRM/AUM.
          </p>
          <p>© {new Date().getFullYear()} PRM Palur Utara.</p>
        </div>
      </div>
    </footer>
  )
}


function ProtectedRoute({ children }) {
  const [status, setStatus] = useState(() =>
    sessionStorage.getItem('accessToken')
      ? 'checking'
      : 'denied'
  )

  useEffect(() => {
    const token = sessionStorage.getItem('accessToken')

    if (!token) return
    let active = true

    apiFetch('/kelola/pesan/', { token })
      .then(() => {
        if (active) setStatus('allowed')
      })
      .catch(() => {
        sessionStorage.removeItem('accessToken')
        sessionStorage.removeItem('refreshToken')
        if (active) setStatus('denied')
      })

    return () => {
      active = false
    }
  }, [])

  if (status === 'checking') {
    return <main className="inner-page">Memeriksa akses admin...</main>
  }

  if (status === 'denied') {
    return <Navigate to="/masuk" replace />
  }

  return children
}

function AppContent() {
  const [profile, setProfile] = useState(null)

  return (
    <>
      <Header profile={profile} />
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              profile={profile}
              onProfileLoaded={setProfile}
            />
          }
        />
        
        <Route
          path="/profil"
          element={
            <DataPage
              title="Profil Organisasi"
              endpoint="/profil/"
              metaTitle="Profil Organisasi | PRM Palur Utara"
              metaDescription="Kenali Pimpinan Ranting Muhammadiyah Palur Utara melalui profil, visi, misi, dan informasi organisasi."
              renderItem={(item) => (
                <div className="profil-detail">
                  <div className="profil-intro">
                    <span className="section-eyebrow">IDENTITAS ORGANISASI</span>
                    <h2>{item.nama_organisasi}</h2>
                    {item.jenis_organisasi && (
                      <p className="profil-jenis">{item.jenis_organisasi}</p>
                    )}
                  </div>

                  <section className="profil-info-card profil-deskripsi">
                    <div className="profil-card-heading">
                      <span className="profil-icon">01</span>
                      <h3>Deskripsi Organisasi</h3>
                    </div>
                    <p>{item.deskripsi || 'Informasi deskripsi belum tersedia.'}</p>
                  </section>

                  <section className="profil-info-card">
                    <div className="profil-card-heading">
                      <span className="profil-icon">02</span>
                      <h3>Sejarah Organisasi</h3>
                    </div>
                    <p>{item.sejarah || 'Belum tersedia.'}</p>
                  </section>

                  {item.visi && (
                    <section className="profil-info-card profil-visi">
                      <div className="profil-card-heading">
                        <span className="profil-icon">03</span>
                        <h3>Visi</h3>
                      </div>
                      <p>{item.visi}</p>
                    </section>
                  )}

                  {item.misi && (
                    <section className="profil-info-card profil-misi">
                      <div className="profil-card-heading">
                        <span className="profil-icon">04</span>
                        <h3>Misi</h3>
                        </div>
                     <div className="profil-misi-list">
                      {item.misi.split(/(?=\d+\.\s)/).map((bagian, index) =>
                        index === 0 ? (
                          <p className="profil-misi-pengantar" key={index}>
                            {bagian.trim()}
                          </p>
                        ) : (
                          <div className="profil-misi-item" key={index}>
                            <span className="profil-misi-number">
                              {String(index).padStart(2, "0")}
                            </span>
                            <p>{bagian.replace(/^\d+\.\s*/, "").trim()}</p>
                          </div>
                        )
                      )}
                    </div>
                    </section>
                  )}
                </div>
              )}
            />
          }
        />

        <Route
          path="/pengurus"
          element={
            <DataPage
              title="Pengurus"
              endpoint="/pengurus/"
              renderItem={(item) => (
                <>
                  <div className="pengurus-photo">
                    {item.foto ? (
                      <img src={item.foto} alt={item.nama} />
                    ) : (
                      <div className="pengurus-photo-placeholder">
                        <svg viewBox="0 0 200 200" aria-hidden="true">
                          <circle cx="100" cy="65" r="34" fill="currentColor" />
                          <path
                            d="M25 185 C32 130 65 105 100 105 C135 105 168 130 175 185 Z"
                            fill="currentColor"
                          />
                        </svg>
                        <span>Foto belum tersedia</span>
                      </div>
                    )}
                  </div>
                  <div className="pengurus-card-content">
                  <h2>{item.nama}</h2>
                  <p>{item.jabatan}</p>
                  <small>{item.periode}</small>
                </div>
                </>
              )}
            />
          }
        />
        <Route
          path="/layanan"
          element={
            <DataPage
              title="Program"
              endpoint="/layanan/"
              metaTitle="Program | PRM Palur Utara"
              metaDescription="Informasi program dan kegiatan Pimpinan Ranting Muhammadiyah Palur Utara."
              renderItem={(item) => (
              <Link
                to={`/layanan/${item.slug}`}
                className="program-card-link"
              >
                {item.gambar && <img src={item.gambar} alt={item.nama} />}
                <h2>{item.nama}</h2>
                <p>{item.ringkasan}</p>
              </Link>
            )}
            />
          }
        />

          <Route
          path="/layanan/:slug"
          element={<ProgramDetailPage />}
        />

        <Route
          path="/agenda"
          element={<AgendaPage />}
        />

        <Route
          path="/berita"
          element={<BeritaPage />}
        />
        <Route
          path="/berita/:slug"
          element={<BeritaDetailPage />}
        />
        <Route
          path="/kontak"
          element={<KontakPage />}
        />
        <Route
          path="/masuk"
          element={<LoginPage />}
        />
        <Route
          path="/kelola"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
        path="*"
        element={<NotFoundPage />}
        />
      </Routes>
      <Footer profile={profile} />
    </>
  )
}

function App() {
  return <AppContent />
}

export default App