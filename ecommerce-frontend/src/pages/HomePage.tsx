import ExploreSection from '../components/sections/ExploreSection';
import FAQSection from '../components/sections/FAQSection';

const HomePage = () => {
  return (
    <div className="min-h-screen bg-white">
      <ExploreSection />
      <FAQSection />
      {/* Add more sections here as needed */}
     
    </div>
  );
};

export default HomePage;
