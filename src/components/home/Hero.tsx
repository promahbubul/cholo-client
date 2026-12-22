import { VehicleImage } from "@/components/vehicles/VehicleImage";
import { HeroSearch } from "./HeroSearch";

const HERO_CAR =
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Honda_Civic_%282021%29_sedan_Sport_DSC_7054.jpg/960px-Honda_Civic_%282021%29_sedan_Sport_DSC_7054.jpg";
const HERO_BIKE =
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Royal_Enfield_Classic_350_-_Gran_Via_-_Madrid_01.jpg/960px-Royal_Enfield_Classic_350_-_Gran_Via_-_Madrid_01.jpg";

const PROMISES = ["Pay with bKash, Nagad or card", "Dates locked once you pay", "No hidden fees"];

// Section 1: a dark card with the headline, the search box, and two photos
export function Hero() {
  return (
    <section className="px-3 pt-3 sm:px-4">
      <div className="dot-grid relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-ink px-6 py-14 sm:px-10 lg:py-20">
        {/* Soft green glow behind the text */}
        <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-emerald-500/20 blur-3xl" aria-hidden />

        <div className="relative grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <p className="rounded-full border border-white/15 px-3 py-1 text-xs font-medium uppercase tracking-widest text-road">
              Car &amp; bike rental · Bangladesh
            </p>
            <h1 className="font-display text-5xl font-bold leading-[1.02] text-white sm:text-6xl lg:text-7xl">
              Rent a ride.
              <br />
              <span className="font-bangla text-road">চলো!</span>
            </h1>
            <p className="max-w-md text-lg text-gray-300">
              Cars and bikes from owners near you. Check the dates, pay online in a minute, and pick up the keys.
            </p>
            <HeroSearch />
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-400">
              {PROMISES.map((p) => (
                <li key={p} className="flex items-center gap-1.5">
                  <span className="text-emerald-400" aria-hidden>✓</span> {p}
                </li>
              ))}
            </ul>
          </div>

          {/* Two overlapping photos, slightly turned, like prints on a table */}
          <div className="relative mx-auto hidden h-[26rem] w-full max-w-lg sm:block" aria-hidden>
            <div className="absolute right-0 top-0 w-[82%] rotate-2 overflow-hidden rounded-3xl border-4 border-white/10 shadow-2xl">
              <VehicleImage src={HERO_CAR} alt="" className="aspect-4/3 w-full object-cover" />
            </div>
            <div className="absolute bottom-0 left-0 w-[52%] -rotate-3 overflow-hidden rounded-3xl border-4 border-ink shadow-2xl">
              <VehicleImage src={HERO_BIKE} alt="" className="aspect-square w-full object-cover" />
            </div>
            <div className="absolute bottom-10 right-4 rounded-2xl bg-road px-4 py-3 text-ink shadow-xl">
              <p className="text-xs font-medium uppercase tracking-wide">Booked in</p>
              <p className="font-display text-2xl font-bold">3 steps</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
