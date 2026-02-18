import ContactForm from '../components/sections/ContactForm';
import ContactInfo from '../components/sections/ContactInfo';
import { MapPin } from 'lucide-react';

const ContactPage = () => {
  return (
    <div className="min-h-screen bg-white pt-20">
      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Get in Touch
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Have questions about our furniture? Ready to transform your space? 
              We're here to help you create the home of your dreams.
            </p>
            <div className="flex justify-center">
              <div className="w-24 h-1 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Content - Image Left, Form Right */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
              {/* Image on LEFT */}
              <div className="lg:order-1">
                <div className="rounded-2xl overflow-hidden shadow-xl h-full">
                  <img
                    src="https://images.unsplash.com/photo-1769717476866-ac3717d1b314?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3MjAxN3wwfDF8c2VhcmNofDMzfHxhcnRpc2FuJTIwbW9yb2Njb3xlbnwwfHx8fDE3NzA3Mjg4ODR8MA&ixlib=rb-4.1.0&q=85&q=85&fmt=jpg&crop=entropy&cs=tinysrgb&w=450"
                    alt="Moroccan artisan craftsmanship"
                    className="w-full h-full min-h-[500px] object-cover"
                  />
                </div>
              </div>
              
              {/* Contact Form on RIGHT */}
              <div className="lg:order-2">
                <ContactForm />
              </div>
            </div>
            
            {/* Contact Information BELOW (Full width) */}
            <div className="mt-16 lg:mt-24">
              <ContactInfo />
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Visit Our Showroom
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Experience our furniture in person at our flagship showroom
              </p>
            </div>
            
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="h-[300px] md:h-[400px] bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
                <div className="text-center p-8">
                  <MapPin className="w-16 h-16 text-amber-600 mb-6 mx-auto" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    Artisan's Atelier
                  </h3>
                  <p className="text-gray-700 mb-2">123 Design Street, Casablanca 20250</p>
                  <p className="text-gray-600">Morocco</p>
                  <div className="mt-6 flex flex-col sm:flex-row gap-4 justify-center">
                    <a 
                      href="https://maps.google.com/?q=Casablanca+Morocco" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                    >
                      Open in Maps
                    </a>
                    <a 
                      href="tel:+212522123456" 
                      className="inline-flex items-center justify-center px-6 py-3 border border-amber-600 text-amber-600 rounded-lg hover:bg-amber-50 transition-colors"
                    >
                      Call Directions
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;