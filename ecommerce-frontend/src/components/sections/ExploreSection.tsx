import React from 'react';
import { Link } from 'react-router-dom';

const ExploreSection = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-white py-16 md:py-24 lg:py-32">
      
     
      
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Main heading */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Ready to Redesign
            <br />
            <span className="text-amber-600">Your Home?</span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Explore collections made to transform every space into something special
          </p>
          
          {/* Button */}
          <div className="mt-10">
            <Link
              to="/collections"
              className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              Explore the Collection
              {/* Arrow icon */}
              <svg 
                className="ml-3 w-5 h-5" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M17 8l4 4m0 0l-4 4m4-4H3" 
                />
              </svg>
            </Link>
          </div>
          
          {/* Optional decorative element */}
          
        </div>
      </div>
       <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            More Coming Soon
          </h2>
          <p className="text-gray-600">
            We're working on more amazing features for your home design journey.
          </p>
        </div>
      </section>
    </section>
    
  );
};

export default ExploreSection;