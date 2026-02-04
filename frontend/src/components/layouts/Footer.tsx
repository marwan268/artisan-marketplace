import { Armchair } from "lucide-react"
import { Button} from "../ui/button"
import { Input} from "../ui/input"

const Footer = () => {
  return (
    <div className="bg-black w-screen md:h-116.5 h-full md:px-25 md:pt-20 md:pb-10 flex flex-col md:gap-20 gap-10 text-white">
        <div className="flex md:justify-between md:p-0 px-5 py-15 md:flex-row flex-col gap-20">
            <div className="md:hidden flex flex-row gap-1 text-2xl items-center"><Armchair /> logo</div>
            <div className="flex md:flex-row md:gap-20 flex-col gap-10">
                <div className="flex flex-col gap-8">
                    <span className="font-bold text-2xl">Shop</span>
                    <div className="flex md:flex-col gap-8">
                        <span className="font-extralight text-gray-200">Living Room</span>
                        <span className="font-extralight text-gray-200">Bedroom</span>
                        <span className="font-extralight text-gray-200">Dining</span>
                    </div>    
                </div>
                <div className="flex flex-col gap-8">
                    <span className="font-bold text-2xl">Info</span>
                    <div className="flex md:flex-col gap-8">
                        <span className="font-extralight text-gray-200">About Us</span>
                        <span className="font-extralight text-gray-200">FAQs</span>
                        <span className="font-extralight text-gray-200">Shipping</span>
                    </div>  
                    
                </div>
                <div className="flex flex-col gap-8">
                    <span className="font-bold text-2xl">Help</span>
                    <div className="flex md:flex-col gap-8">
                        <span className="font-extralight text-gray-200">Contact</span>
                        <span className="font-extralight text-gray-200">Track Order</span>
                        <span className="font-extralight text-gray-200">Warranty</span>
                    </div>  
                    
                </div>
                <div className="flex flex-col gap-8">
                    <span className="font-bold text-2xl">Follow Us</span>
                    <div className="flex md:flex-col gap-8">
                        <span className="font-extralight text-gray-200">Instegram</span>
                        <span className="font-extralight text-gray-200">Facebook</span>
                        <span className="font-extralight text-gray-200">Pintrest</span>
                    </div>  
                    
                </div>
            </div>
            <div className="flex flex-col gap-15">
                <div className="flex flex-col gap-3">
                    <span className="font-bold text-2xl">Join the Infurnish Circle</span>
                    <span className="font-extralight text-gray-200">Get exclusive offers, new arrivals, and style tips delivered to your inbox.</span>
                </div>
                <div className="flex flex-row gap-6">
                    <Input placeholder="Email" />
                    <Button className="bg-white text-black">Subscribe</Button>
                </div>
            </div>
        </div>
        <div className="text-white flex justify-between border-t px-5 py-10">
            <div className="hidden md:flex md:flex-row gap-1 text-2xl  items-center"><Armchair />logo</div>
            <div className="flex flex-col gap-1 md:flex-row md:gap-4">
                <span className="font-bold">Copyright © 2026</span>
                <div className="flex flex-row gap-10 md:gap-4 ">
                    <span className="">Privacy Policy</span>
                    <span className="">Term and conditions</span>
                </div>
                
            </div>
        </div>
    </div>
  )
}

export default Footer