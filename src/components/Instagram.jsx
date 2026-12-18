import SectionHeader from "./ui/SectionHeader";
import instagramPosts from "../instagram-data";
import { INSTAGRAM_HANDLE, LINKS } from "../content/site";
import "./Instagram.css";

const BASE = import.meta.env.BASE_URL;

// The handle is one long word. On a narrow phone it may break after the underscore.
const [handleStart, handleEnd = ""] = INSTAGRAM_HANDLE.split(/(?<=_)/);

export default function Instagram() {
  return (
    <section id="instagram" className="section instagram">
      <div className="container">
        <SectionHeader
          title={
            <>
              {handleStart}
              <wbr />
              {handleEnd}
            </>
          }
        >
          See every run and coffee stop over on Instagram.
        </SectionHeader>

        {instagramPosts.length > 0 && (
          <ul className="instagram__grid">
            {instagramPosts.map((post) => (
              <li key={post.id}>
                <a
                  className="instagram__post"
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={`${BASE}${post.src}`}
                    alt={post.caption || "Tour de Coffee on Instagram"}
                    loading="lazy"
                  />
                  {post.caption && <span className="instagram__caption">{post.caption}</span>}
                </a>
              </li>
            ))}
          </ul>
        )}

        <p className="instagram__follow">
          <a className="btn" href={LINKS.instagram} target="_blank" rel="noopener noreferrer">
            Follow on Instagram
          </a>
        </p>
      </div>
    </section>
  );
}
