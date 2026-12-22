// A round photo, or the first letter of the name when there is no photo
export function Avatar({ name, photo, size = "size-9" }: { name: string; photo: string; size?: string }) {
  return photo ? (
    // eslint-disable-next-line @next/next/no-img-element -- photos come from many hosts (Google, Cloudinary)
    <img src={photo} alt="" referrerPolicy="no-referrer" className={`${size} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-800`}>
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
