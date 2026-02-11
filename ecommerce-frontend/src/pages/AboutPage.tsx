import { Target, Heart, Users, Shield } from 'lucide-react';
import ExploreSection from '../components/sections/ExploreSection';

const AboutPage = () => {
  const values = [
    {
      icon: <Target className="w-8 h-8 text-amber-600" />,
      title: 'Our Mission',
      description: 'To make exceptional home design accessible to everyone, creating spaces that inspire and function beautifully.',
    },
    {
      icon: <Heart className="w-8 h-8 text-amber-600" />,
      title: 'Our Passion',
      description: 'We believe your home should tell your story. We curate pieces that blend aesthetics with everyday practicality.',
    },
    {
      icon: <Users className="w-8 h-8 text-amber-600" />,
      title: 'For Real People',
      description: 'Our designs consider real-life needs — from busy families to growing professionals and everyone in between.',
    },
    {
      icon: <Shield className="w-8 h-8 text-amber-600" />,
      title: 'Quality Promise',
      description: 'Each piece is carefully selected for durability, craftsmanship, and timeless design that lasts for years.',
    },
  ];

  return (
    <div className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 md:py-24 bg-gradient-to-br from-gray-50 to-white">
        
       
        
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Our Journey Toward
                <br />
                <span className="text-amber-600">Thoughtful Living</span>
              </h1>
              
              <div className="flex justify-center mb-8">
                <div className="w-32 h-1 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full"></div>
              </div>
            </div>
            
            {/* Image on left, text on right - IMPROVED */}
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12">
              <div className="flex flex-col lg:flex-row gap-8 md:gap-12 items-start">
                {/* Image on LEFT - Better sizing */}
                <div className="lg:w-2/5">
                  <div className="rounded-xl overflow-hidden shadow-lg h-full">
                    <img
                      src="https://images.unsplash.com/photo-1758444829832-c247afd25d08?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                      alt="Modern living room with thoughtful design"
                      className="w-full h-full min-h-[300px] md:min-h-[400px] object-cover rounded-xl"
                    />
                  </div>
                </div>
                
                {/* Text on RIGHT - Adjusted for better balance */}
                <div className="lg:w-3/5">
                  <p className="text-lg md:text-xl text-gray-700 leading-relaxed mb-6">
                    <span className="font-semibold text-gray-900">INFURNISH</span> started with a passion for redefining how people experience their homes. What began as a small collection of modern furniture has grown into a trusted destination for beautifully designed, functional pieces made for real life.
                  </p>
                  
                  <p className="text-lg md:text-xl text-gray-700 leading-relaxed mb-8">
                    Our mission has always been to make home design more accessible, more personal, and more sustainable — without sacrificing quality. Every product we offer is a result of thoughtful curation, crafted by skilled makers, and built to enhance the way you live.
                  </p>
                  
                  {/* Optional: Add a decorative element */}
                  <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                    <div className="text-amber-600 font-bold text-xl">*</div>
                    <span className="text-gray-700">"Handcrafted Soul, Moroccan Heart."</span>
                    <div className="text-amber-600 font-bold text-xl">*</div>
                  </div>


              

                </div>

               
              </div>
            </div>
          </div>
        </div>
              {/* Stats Section */}
           <div className="mt-20 pt-12 border-t border-gray-200">
              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-amber-600 mb-2">5K+</div>
                  <div className="text-gray-600">Homes Transformed</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-amber-600 mb-2">50+</div>
                  <div className="text-gray-600">Skilled Artisans</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl md:text-5xl font-bold text-amber-600 mb-2">100%</div>
                  <div className="text-gray-600">Satisfaction Guarantee</div>
                </div>
              </div>
            </div>
      </section>

      {/* Values Section - Keep exactly as before */}
      <section className="py-16 md:py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                More Than Furniture
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                We're building a community around thoughtful living and intentional design
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => (
                <div 
                  key={index} 
                  className="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 p-3 bg-blue-50 rounded-full">
                      {value.icon}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">
                      {value.title}
                    </h3>
                    <p className="text-gray-600">
                      {value.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            
           
           
          </div>
          
        </div>
        
      </section>
      <div><ExploreSection /></div>
    </div>
    
  );
};

export default AboutPage;