import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const ContactInfo = () => {
  const contactDetails = [
    {
      icon: <MapPin className="w-6 h-6 text-amber-600" />,
      title: 'Showroom Address',
      details: ['123 Design Street, Casablanca 20250, Morocco'],
    },
    {
      icon: <Phone className="w-6 h-6 text-amber-600" />,
      title: 'Phone Numbers',
      details: ['+212 522-123456 (Office)', '+212 600-123456 (Mobile)'],
    },
    {
      icon: <Mail className="w-6 h-6 text-amber-600" />,
      title: 'Email Addresses',
      details: ['hello@infurnish.com', 'support@infurnish.com'],
    },
    {
      icon: <Clock className="w-6 h-6 text-amber-600" />,
      title: 'Business Hours',
      details: ['Mon-Fri: 9AM - 7PM', 'Sat: 10AM - 6PM', 'Sun: 11AM - 5PM'],
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 md:p-10">
      <div className="text-center mb-10">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
          Contact Information
        </h2>
        <p className="text-gray-600">
          Reach out to us through any of these channels
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {contactDetails.map((item, index) => (
          <div 
            key={index} 
            className="bg-gray-50 rounded-xl p-6 hover:shadow-md transition-shadow duration-300"
          >
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 p-3 bg-amber-50 rounded-full">
                {item.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {item.title}
              </h3>
              <div className="space-y-1">
                {item.details.map((detail, idx) => (
                  <p key={idx} className="text-gray-600 text-sm">
                    {detail}
                  </p>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Additional Info */}
      <div className="mt-10 pt-8 border-t border-gray-200 text-center">
        <p className="text-gray-600 mb-6">
          For urgent inquiries, please call our support line directly.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a 
            href="tel:+212522123456" 
            className="inline-flex items-center justify-center px-6 py-3 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium"
          >
            <Phone className="w-5 h-5 mr-2" />
            Call Now
          </a>
          <a 
            href="mailto:hello@infurnish.com" 
            className="inline-flex items-center justify-center px-6 py-3 border border-amber-600 text-amber-600 rounded-lg hover:bg-amber-50 transition-colors font-medium"
          >
            <Mail className="w-5 h-5 mr-2" />
            Email Us
          </a>
        </div>
      </div>
    </div>
  );
};

export default ContactInfo;