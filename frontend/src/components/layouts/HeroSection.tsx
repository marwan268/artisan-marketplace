import { Button } from "../ui/button"

export default function HeroSection () {
    return (
        <section className="relative bg-[url(https://images.unsplash.com/photo-1721508490084-1b1de5b230d4?q=80&w=871&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D)] bg-cover bg-center flex w-full justify-center px-5 pt-15 pb-75 lg:px[390px] py[80px]">
            <div className="absolute inset-0 bg-black opacity-50 "></div>
            <div className="flex flex-col text-center gap-4 items-center z-10 ">
                <h1 className="text-primary-15 text-[48px] leading-[1.2] font-bold w-full- lg:text-[80px] lg:w-[660px] md:text-[50px] md:w-[400px]">New Collections Have Arrived</h1>
                <p className="text-white text-center text-[18px]">Explore furniture designed to transform your space — <span className="font-bold">now with up to 30% off</span></p>
            <Button className="mt-2 w-50 h-12 rounded-[4]">
            Explore the Collection
            </Button>
            </div>
        </section>
    )
}