import AboutSection from "../../components/layouts/AboutSection"
import ExploreSection from "../../components/layouts/ExploreSection"
import FAQSection from "../../components/layouts/FAQsection"
import Footer from "../../components/layouts/Footer"
import HeroSection from "../../components/layouts/HeroSection"
import Navbar from "../../components/layouts/Navbar"

const HomePage = () => {
  return (
    <div className="w-screen">
        <Navbar />
        <HeroSection />
        <AboutSection />
        <ExploreSection />
        <FAQSection />
        <Footer />
    </div>
  )
}

export default HomePage