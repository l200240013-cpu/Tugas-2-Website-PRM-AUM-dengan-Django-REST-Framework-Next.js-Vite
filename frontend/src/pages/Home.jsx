import "./Home.css";

function Home() {
  return (
    <main className="home">
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-overlay">
          <div className="hero-content">
            <span className="hero-label">SD IPK Muhammadiyah Delanggu</span>

            <h1>
              Membentuk Generasi
              <br />
              Islami, Cerdas, dan
              <br />
              Berprestasi
            </h1>

            <p>Mewujudkan generasi unggul yang berakhlak mulia, berilmu, mandiri, dan siap menghadapi masa depan.</p>

            <div className="hero-buttons">
              <a href="/profil" className="hero-button primary">
                Kenali Sekolah Kami
              </a>

              <a href="/layanan/unggulan" className="hero-button secondary">
                Program Unggulan
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* PROFIL SINGKAT */}
      <section className="profile-section">
        <div className="profile-container">
          <div className="profile-image">
            <img src="/images/lingkungan_sekolah.jpeg" alt="Lingkungan SD IPK Muhammadiyah Delanggu" />
            <div className="profile-image-label">
              <strong>SD IPK Muhammadiyah Delanggu</strong>
              {/* <span>Delanggu, Klaten</span> */}
            </div>
          </div>

          <div className="profile-content">
            <span className="section-label">TENTANG KAMI</span>

            <h2>
              Mengenal Lebih Dekat
              <br />
              Sekolah Kami
            </h2>

            <p>SD Islam Program Khusus Muhammadiyah Delanggu merupakan lembaga pendidikan dasar yang berkomitmen membentuk generasi Islami, cerdas, mandiri, dan berprestasi.</p>

            <p>Berdiri sejak tahun 2004, sekolah kami menghadirkan pendidikan yang memadukan ilmu pengetahuan, pembentukan karakter, dan nilai-nilai keislaman dalam lingkungan belajar yang positif.</p>

            <div className="profile-features">
              <div>
                <strong>2004</strong>
                <span>Tahun Berdiri</span>
              </div>

              <div>
                <strong>A</strong>
                <span>Akreditasi</span>
              </div>

              <div>
                <strong>Full Day</strong>
                <span>Sistem Pembelajaran</span>
              </div>
            </div>

            <a href="/profil" className="profile-button">
              Selengkapnya Tentang Kami
              <span> →</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
