import { Hammer, Leaf, Sofa, Van } from "lucide-react";

function AboutSection() {
  return (
    <div className="py-15 px-5 space-y-15 md:py-20 md:px-25 bg-[#F8F6F1]">
      {/* About */}
      <div className="space-y-10 lg:flex lg:items-center lg:gap-20">
        {/* IMAGE */}
        <div className="relative w-full lg:flex-1 aspect-video">
          <img
            src="../public/images/about-image.jpg"
            alt="About Image"
            className="w-full h-full object-cover rounded-lg"
          />
        </div>

        {/* TEXT */}
        <div className="space-y-10 lg:flex-1">
          <div className="space-y-6">
            <h4 className="text-lg text-gray-400">About us</h4>
            <h2 className="text-4xl font-bold font-kaisei">
              Furniture with Heart, Made for Living
            </h2>
          </div>

          <p className="text-lg text-gray-500">
            Infurnish is more than just a furniture store — it's a destination
            for conscious living. We handpick every piece to offer high-quality,
            sustainable, and beautiful furniture that makes your space truly
            feel like home. With a passion for design and attention to detail,
            we help you create interiors that reflect your story.
          </p>
        </div>
      </div>

      {/* Values */}
      <div className="space-y-5 lg:flex lg:justify-between lg:items-start">
        <div className="flex items-center gap-4">
          <div className="bg-white p-3 rounded-md lg:p-4">
            <Leaf className="size-6 lg:size-9 text-gray-400" />
          </div>
          <p className="text-lg lg:max-w-40">Sustainable Materials</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="rounded-md bg-white p-3 lg:p-4">
            <Sofa className="size-6 lg:size-9 text-gray-400" />
          </div>
          <p className="text-lg lg:max-w-40">Designed for Everyday Living</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="rounded-md bg-white p-3 lg:p-4">
            <Hammer className="size-6 lg:size-9 text-gray-400" />
          </div>
          <p className="text-lg lg:max-w-40">Carefully Crafted by Experts</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="rounded-md bg-white p-3 lg:p-4">
            <Van className="size-6 lg:size-9 text-gray-400" />
          </div>
          <p className="text-lg lg:max-w-40">Hassle-Free Delivery & Returns</p>
        </div>
      </div>
    </div>
  );
}

export default AboutSection;