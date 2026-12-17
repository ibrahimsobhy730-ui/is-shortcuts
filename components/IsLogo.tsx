/* IS logo — Concept 04 arch mark (moved here from App.tsx
   2026-12-17 so the 404 page can wear the exact same mark
   without importing the whole App). Colours follow the
   chosen accent via --logo-* vars, like everywhere else. */
import { useId } from "react";

/* ---------- IS logo ----------
   The official logo: Concept 04 — Modern Architectural,
   the monogram the owner chose himself from the concept
   board and re-confirmed since: a tall serif I woven into
   a THIN frame outline (open where the letters cross it,
   with the filled corner wedge at the top right), and the
   S drawn as a flowing DOUBLE ribbon — two gold bands with
   a fine channel between them — tapering to points at both
   terminals and spilling just past the frame at the lower
   right. This geometry is not hand-invented: it was traced
   from the approved board image itself (colour-unmixed,
   marching-squares contours, simplified and smoothed;
   working files in logo-arch-work/, see trace_board.py),
   after two hand-drawn approximations were rejected as
   cheap and wrong. Drawn as pure vector shapes on
   transparency: no tile, no backing, no background colour,
   no name text beside it. The mark's colours FOLLOW the
   chosen accent, like everything else on the site: the
   frame + I + wedge take the deep shade of the accent
   (--logo-deep; an ivory tint of it at night), the ribbon
   takes the accent gradient (--logo-hi/mid/lo). Nothing is
   locked to navy or gold, and the favicon is generated
   from these same shapes. */
export const LOGO_NAVY_D =
  "M76.4 7.7 L93.5 7.7 L93.9 9.7 Q94.3 11.6 93.9 12.0 Q93.5 12.4 80.4 12.5 L67.4 12.6 L67.4 113.3 Q67.4 213.9 67.8 214.2 Q68.1 214.7 85.8 214.4 Q103.4 214.1 103.8 214.6 Q104.2 214.9 104.2 217.0 L104.2 219.1 L83.8 219.2 Q63.5 219.3 59.1 218.8 Q54.6 218.3 48.9 216.5 Q43.2 214.7 39.3 212.6 Q35.5 210.5 31.6 207.7 Q27.7 204.8 24.4 201.6 Q21.2 198.3 18.3 194.4 Q15.5 190.5 13.9 187.7 Q12.4 184.8 10.8 180.7 Q9.3 176.5 8.2 171.6 Q7.2 166.7 7.4 111.4 Q7.7 56.2 9.8 49.5 Q11.9 42.7 14.4 38.0 Q17.0 33.4 21.6 28.0 Q26.1 22.7 31.8 18.6 Q37.5 14.4 42.2 12.4 Q46.9 10.3 53.1 9.0 Q59.3 7.7 76.4 7.7 Z M232.2 104.3 L232.0 148.8 L231.2 143.7 Q230.2 138.7 228.9 135.3 Q227.6 131.9 227.6 95.9 Q227.6 59.8 226.1 53.6 Q224.5 47.4 222.2 42.7 Q219.8 38.0 217.0 34.2 Q214.1 30.3 212.0 28.0 Q209.7 25.9 209.1 25.8 L208.4 25.6 L208.4 48.2 L208.4 70.7 L206.5 71.1 Q204.5 71.5 204.2 71.1 Q203.8 70.7 202.7 64.2 Q201.7 57.8 200.1 53.3 Q198.6 48.9 196.2 44.5 Q193.9 40.1 190.0 35.2 Q186.1 30.3 181.0 25.8 Q176.0 21.2 169.3 17.3 Q162.5 13.4 158.1 11.9 Q153.7 10.3 147.2 9.0 L140.7 7.7 L161.0 7.7 Q181.2 7.7 187.7 9.3 Q194.2 10.8 198.6 12.9 Q203.0 15.0 206.1 17.0 Q209.2 19.1 213.2 22.9 Q217.3 26.6 220.9 31.6 Q224.5 36.5 227.1 42.2 Q229.7 47.9 231.0 53.9 Q232.3 59.8 232.2 104.3 Z M35.1 113.4 L34.9 204.3 L29.6 199.5 Q24.3 194.7 21.7 191.1 Q19.1 187.4 17.3 183.8 Q15.5 180.2 13.7 173.4 Q11.9 166.7 12.1 111.7 Q12.4 56.7 13.7 52.1 Q15.0 47.4 17.3 42.7 Q19.6 38.0 22.5 34.2 Q25.3 30.3 29.9 26.3 Q34.4 22.2 34.8 22.3 L35.2 22.5 L35.1 113.4 Z M82.0 163.9 L82.1 131.2 L84.0 131.2 Q85.8 131.2 86.1 131.6 Q86.5 131.9 86.5 135.0 Q86.5 138.2 87.3 141.8 Q88.1 145.4 88.1 152.9 Q88.1 160.5 89.4 167.5 Q90.7 174.5 94.1 184.3 Q97.4 194.2 100.7 200.6 L103.9 206.9 L99.0 205.1 Q94.1 203.2 88.0 200.0 Q81.9 196.8 82.0 163.9 Z";
export const LOGO_GOLD_D =
  "M123.1 9.5 Q130.9 7.7 136.6 7.7 Q142.3 7.7 146.2 8.5 Q150.1 9.3 152.3 10.2 L154.5 11.1 L154.1 11.4 Q153.7 11.9 147.2 12.1 Q140.7 12.4 136.9 13.4 Q133.0 14.4 129.1 16.5 Q125.2 18.6 122.2 21.6 Q119.2 24.6 116.9 29.2 Q114.6 33.9 114.0 39.1 Q113.5 44.3 114.3 47.6 Q115.1 51.0 117.4 54.9 Q119.7 58.8 124.3 62.8 Q128.8 66.8 134.0 69.9 Q139.2 73.1 146.5 76.4 Q153.7 79.8 168.0 85.5 Q182.2 91.2 189.8 94.8 Q197.3 98.5 201.4 101.1 Q205.6 103.7 207.7 105.2 Q209.7 106.8 215.3 112.9 Q220.9 119.0 222.7 121.8 Q224.5 124.7 227.1 130.6 Q229.7 136.6 231.0 142.3 Q232.3 148.0 232.6 154.8 Q232.8 161.5 232.3 165.9 Q231.8 170.3 230.7 174.2 Q229.7 178.1 227.1 183.8 Q224.5 189.5 221.4 193.9 Q218.3 198.3 212.7 203.4 Q207.1 208.4 202.7 211.0 Q198.3 213.6 192.1 215.7 Q185.9 217.8 180.7 218.5 Q175.5 219.3 162.5 219.1 Q149.6 218.8 140.0 217.3 Q130.4 215.7 118.7 212.1 Q107.0 208.4 105.3 207.3 Q103.7 206.1 101.3 202.0 Q99.0 197.8 96.4 191.3 Q93.8 184.8 92.3 179.6 Q90.7 174.5 89.4 167.2 Q88.1 159.9 88.1 156.3 Q88.1 152.7 88.5 152.3 L88.9 151.9 L91.3 158.7 Q93.8 165.6 95.9 169.5 Q98.0 173.4 101.6 178.9 Q105.2 184.3 109.0 188.3 Q112.7 192.4 116.4 195.5 Q120.0 198.6 124.9 202.0 Q129.9 205.3 134.8 207.7 Q139.7 210.0 145.9 211.8 Q152.2 213.6 158.4 214.1 Q164.6 214.7 167.7 214.1 Q170.8 213.6 175.2 211.8 Q179.6 210.0 181.2 209.0 Q182.8 207.9 185.7 204.7 Q188.7 201.4 190.0 199.1 Q191.3 196.8 192.1 194.2 Q192.9 191.6 193.1 186.7 Q193.4 181.7 192.9 179.6 Q192.4 177.6 190.3 173.4 Q188.2 169.3 185.0 165.8 Q181.7 162.3 177.6 159.4 Q173.4 156.6 167.2 153.5 Q161.0 150.3 141.5 142.6 Q122.1 134.8 114.6 130.9 Q107.0 127.0 103.4 124.7 Q99.8 122.3 97.2 120.3 Q94.6 118.2 90.8 113.9 Q87.1 109.6 84.7 105.7 Q82.4 101.8 80.3 97.2 Q78.2 92.5 76.7 86.0 Q75.1 79.5 74.9 73.3 Q74.6 67.1 75.4 61.4 Q76.2 55.7 77.5 51.5 Q78.8 47.4 80.6 43.5 Q82.4 39.6 85.5 34.9 Q88.6 30.3 92.7 26.3 Q96.7 22.2 100.5 19.4 Q104.4 16.5 109.9 13.9 Q115.3 11.3 123.1 9.5 Z M191.6 212.1 Q185.4 214.7 183.0 215.2 Q180.7 215.7 178.5 215.6 L176.3 215.4 L182.1 213.2 Q187.9 211.0 192.4 207.9 Q196.8 204.8 200.8 200.0 Q204.8 195.2 206.9 190.8 Q209.0 186.4 209.7 182.8 Q210.5 179.1 210.3 172.4 Q210.0 165.6 208.4 161.0 Q206.9 156.3 204.5 152.4 Q202.2 148.5 196.6 143.0 Q191.1 137.4 183.3 133.2 Q175.5 129.1 152.2 120.5 Q128.8 112.0 118.2 106.8 Q107.6 101.6 103.7 98.7 Q99.8 95.9 96.3 92.4 Q92.8 88.9 90.7 85.8 Q88.6 82.7 86.8 78.0 Q85.0 73.3 84.2 69.2 Q83.4 65.0 83.7 59.6 Q84.0 54.1 85.5 48.7 Q87.1 43.2 89.1 39.3 Q91.2 35.5 94.1 31.8 Q96.9 28.2 101.7 24.2 Q106.5 20.2 110.4 17.8 Q114.3 15.5 118.4 13.9 Q122.6 12.4 126.7 11.6 Q130.9 10.8 132.1 10.9 L133.2 11.1 L128.1 12.8 Q123.1 14.4 117.9 17.6 Q112.7 20.7 107.9 26.0 Q103.1 31.3 101.1 35.2 Q99.0 39.1 98.0 42.5 Q96.9 45.8 96.9 53.9 Q96.9 61.9 98.5 66.6 Q100.0 71.2 102.6 75.4 Q105.2 79.5 110.3 84.4 Q115.3 89.1 122.1 92.8 Q128.8 96.4 155.0 106.3 Q181.2 116.1 189.2 120.3 Q197.3 124.4 201.7 127.5 Q206.1 130.6 209.6 134.2 Q213.1 137.6 215.7 141.3 Q218.3 144.9 220.4 149.8 Q222.4 154.8 223.0 157.1 Q223.5 159.4 223.5 166.7 Q223.5 173.9 222.4 177.8 Q221.4 181.7 219.3 186.1 Q217.3 190.5 214.4 194.4 Q211.5 198.3 207.8 201.8 Q204.0 205.3 200.9 207.4 Q197.8 209.5 191.6 212.1 Z";

export function Logo({ size = 44 }: { size?: number; full?: boolean }) {
  /* .logo-modern gives the bare mark its soft accent-derived
     shadow — following the shapes' own silhouette; no tile
     or backing behind the mark, ever. The traced shapes
     already carry the board's exact weave (which parts of
     the S pass over the frame and the I), so the navy group
     is painted first and the ribbon over it. */
  const gradId = useId();
  const h = Math.round((size * 227) / 240);
  return (
    <span
      className="logo-modern"
      style={{ width: size, height: h }}
      role="img"
      aria-label="IS"
    >
      <svg
        viewBox="0 0 240 227"
        width={size}
        height={h}
        aria-hidden="true"
        className="block"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--logo-hi)" />
            <stop offset="0.5" stopColor="var(--logo-mid)" />
            <stop offset="1" stopColor="var(--logo-lo)" />
          </linearGradient>
        </defs>
        <path d={LOGO_NAVY_D} fill="var(--logo-deep)" fillRule="evenodd" />
        <path d={LOGO_GOLD_D} fill={`url(#${gradId})`} fillRule="evenodd" />
      </svg>
    </span>
  );
}
