import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <h1 className="text-4xl font-bold sm:text-5xl">
        Rent a ride, <span className="text-emerald-600">cholo!</span>
      </h1>
      <p className="max-w-md text-lg text-gray-600">
        Cars and bikes from local owners. Pick your dates, pay online, and hit the road.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/vehicles" className="rounded-lg bg-emerald-600 px-5 py-3 font-medium text-white hover:bg-emerald-700">
          Browse vehicles
        </Link>
        <Link href="/register" className="rounded-lg border border-gray-300 bg-white px-5 py-3 font-medium hover:bg-gray-50">
          List your vehicle
        </Link>
      </div>
    </main>
  );
}
