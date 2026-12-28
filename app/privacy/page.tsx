import type { Metadata } from "next";
import Link from "next/link";
import { LegalDoc, type LegalSection } from "@/components/legal/LegalDoc";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Mahayuddh collects, why, who sees it, and how to get it deleted.",
  alternates: { canonical: "/privacy" },
};

const mail = <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>;

const sections: LegalSection[] = [
  {
    id: "collect",
    heading: "What we collect",
    body: (
      <>
        <ul>
          <li>
            <strong>Account.</strong> Your email address, username and avatar, and which parts of your profile page you
            hide. Your avatar is the picture that comes with a Google or GitHub sign-in, or one you upload. An uploaded
            picture is made small first, which leaves out where and when it was taken, and anyone who has the address of
            the file can open it. Changing or removing it, or deleting your account, deletes the file. Your password is held by our authentication provider as a salted hash; we never see it.
          </li>
          <li>
            <strong>Practice.</strong> Your battles (problem, time, outcome), solves and attempts, streaks, review
            queue, bookmarks, sheet progress and practice objective, questions you add from other sites, and your college, if you add it. If you connect a LeetCode username, the public
            profile stats we read for it. If you connect Codeforces or AtCoder, your username and rating there, and
            which questions you solved and when. Disconnecting deletes them.
          </li>
          <li>
            <strong>LeetCode session, only if you choose to import your history.</strong> If you paste your
            LeetCode session cookie, or give your LeetCode password, we use it to read your submission history. A
            password is used once to sign in to LeetCode and is never stored. The session we get back is stored
            encrypted (AES-256-GCM) and used only to read your history.
          </li>
          <li>
            <strong>What you write.</strong> Notes, approaches, lessons, feed posts, discussions and replies,
            stuck requests and hints, challenges and their messages.
          </li>
          <li>
            <strong>Social.</strong> Squads you create or join, invites and who referred you, people you follow,
            people you block, and reports you file.
          </li>
          <li>
            <strong>Notifications.</strong> The notifications we send you and whether you have read them, your
            notification preferences, and, if you turn on push alerts, the push subscription your browser gives us.
          </li>
          <li>
            <strong>Usage events.</strong> Which features you use (for example &ldquo;battle started&rdquo; or
            &ldquo;challenge sent&rdquo;), tied to your account and stored in our own database. Before you sign in, we
            count things like the front page, an opened invite link or the sign-up page, and the app or site it was
            opened from (for example Instagram), with nothing that says who you are. We do not use advertising scripts.
          </li>
          <li>
            <strong>Pages you open, and a recording of your visit.</strong> While you are signed in, PostHog keeps the
            pages you open and a recording of how you move, tap and scroll, with your account ID, your username, your
            browser and your rough location (your city, never your address). We watch recordings to see where people get stuck.
            Everything you type is hidden in them: passwords, code, notes and messages. So is what people wrote, and
            the names on your squad, feed, notebook and profile pages. The words of our own lessons, menus and buttons
            show. You can turn this off in Settings, then Privacy.
          </li>
          <li>
            <strong>Technical.</strong> Your IP address is used in memory to limit how often requests can be made;
            it is not stored with your account or events. Our hosting providers keep standard server logs.
          </li>
          <li>
            <strong>On your device.</strong> A sign-in cookie, and browser storage for things like a running
            battle&rsquo;s timer and battle notes, which stay on that device. PostHog keeps a random
            number there, so one person isn&rsquo;t counted twice. Signing out replaces it.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "use",
    heading: "How we use it",
    body: (
      <ul>
        <li>To run Mahayuddh: sign you in, show your practice, squads, feed and leaderboards, and send you notifications.</li>
        <li>To show your work to the people you choose (see the next section).</li>
        <li>To keep it safe: rate limits, reports, blocking and removing abuse.</li>
        <li>
          To improve it: we look at usage events together to see which features help people practise, and at pages
          opened and recordings, one visit at a time, to find what confuses people.
        </li>
      </ul>
    ),
  },
  {
    id: "visibility",
    heading: "Who can see what",
    body: (
      <>
        <p>
          Notes and approaches have a visibility you pick: <strong>Private</strong> (only you),{" "}
          <strong>Squad</strong> (members of your active squad) or <strong>Public</strong>. Squad members see the
          squad&rsquo;s activity, including solves, challenges, approaches shared with the squad, the member list
          and the squad leaderboard.
        </p>
        <p>
          You need an account to open anything here except the front page and these documents. Once signed in, anyone can
          open your profile at <code>/u/&lt;username&gt;</code>, public approaches, battle proof cards, public lessons,
          and a squad&rsquo;s frozen weekly recaps and season results. Anyone signed in who has the link to a question
          list you made can open it. If you share a list with a squad, its members also find it on their own pages, with
          your username, until you stop sharing it or leave the squad. The small picture a link shows in a chat or a post
          can be seen by anyone who gets the link.
        </p>
        <p>
          Anyone signed in can open your profile page, except people you block. It shows your username, your avatar, when
          you joined, and your public approaches and lessons. It also shows the days you practised in the last 12 months,
          how many questions you solved on each site, the patterns you have started and your contest ratings. Those come
          only from accounts on other sites you proved are yours. With them come the topics LeetCode shows for you, and your
          badges. On this page, questions you tick by hand are only shown to you.
        </p>
        <p>
          You can hide the days, the questions, the patterns and the ratings: go to Settings, then Privacy. Your usernames
          on other sites, how your ratings moved in each contest, and your GitHub (its name, contributions, languages and
          pinned projects) are not on the page unless you turn them on there. These switches change your profile page and the
          picture its link shows. A picture that is already in a chat or a post may stay as it was. The leaderboard, your
          squad and the feed still show your solves and ratings.
        </p>
        <p>
          The leaderboard shows other members your username, your points and how many easy, medium and hard questions they
          came from, counted only from solves we can see on LeetCode, Codeforces and AtCoder. It also shows your contest
          rating on each site you connected or checked. Questions you tick by hand are never counted there. If you add your
          college, people who typed the same one see you together in its list; your college isn&rsquo;t shown anywhere else.
        </p>
        <p>
          If you share a link to your year, the link itself carries your name, what your year is called, how many
          days of each week you practised and how many questions you solved. Anyone who gets it can see them, and it
          can&rsquo;t be taken back.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    heading: "Services we use",
    body: (
      <>
        <p>We do not sell your data. We share it only with the services that run Mahayuddh for us:</p>
        <ul>
          <li><strong>Supabase</strong>: our database and sign-in.</li>
          <li><strong>Google (Gmail)</strong>: sends the sign-up confirmation and password-reset emails.</li>
          <li>
            <strong>Vercel</strong>: hosts the website, and runs the C++ and Java programs you write in lessons. Python and
            SQL run in your own browser.
          </li>
          <li>
            <strong>GitHub</strong>: keeps our nightly backup, which is locked with a password before it is sent there. If you
            sign in with GitHub or connect it, we also read what it shows everyone about you, for your profile: your
            contributions, public projects, languages and pull requests. A copy may stay on our server for a few hours.
          </li>
          <li>
            <strong>PostHog</strong>: tells us when a page breaks, counts the pages people open and keeps the
            recordings described above, on its servers in the EU. An error comes with the page it happened on and your
            account ID. It also draws our charts of how many people get from the front page to their first lesson: our
            server sends it the visits counted before sign-in and, from 3 January 2027, a copy of the usage events,
            with a code in place of your account.
          </li>
          <li>
            <strong>Sarathi, the AI practice guide.</strong> When you ask Sarathi for help (stuck hints, explain-back,
            mistake explanations or interview follow-ups), the problem and the text you
            submit are sent to a third-party AI service, which passes them to the model it selects to write
            Sarathi&rsquo;s reply. With the free models we use, the model&rsquo;s provider may keep that text to improve
            its service. Do not put personal information in that text.
          </li>
          <li>
            <strong>LeetCode</strong>: we read public data for the LeetCode username you connect, and your history if you give us a session.
            If you only type a name to see its year, we read that name&rsquo;s public calendar, show it to nobody but you, and don&rsquo;t
            save the name with your account. A copy of LeetCode&rsquo;s answer may stay on our server for a while, so we don&rsquo;t ask twice.
            We count how many names you look up in a day, not which ones.
          </li>
          <li>
            <strong>Codeforces and AtCoder</strong>: if you connect an account, we look for your one-time code on its
            public profile, then read its public rating and accepted answers every few hours. AtCoder answers come
            from AtCoder Problems (kenkoooo.com), a free community service, which is sent your AtCoder username.
          </li>
          <li>
            <strong>CodeChef, HackerRank, GeeksforGeeks, Code360, InterviewBit, HackerEarth, Kaggle and TensorTonic</strong>:
            if you connect an account, we look for your one-time code on its public profile, then read what that page shows
            everyone about once a day: how many questions you solved, and your rating, contests, medals and badges if it has
            them. Each site is sent only your username there, or the id it gives your account.
          </li>
          <li><strong>Browser push services</strong> (from Google, Mozilla or Apple) deliver push alerts if you turn them on.</li>
        </ul>
        <p>These providers may process data outside India. We may also disclose data when the law requires it.</p>
      </>
    ),
  },
  {
    id: "retention",
    heading: "How long we keep it",
    body: (
      <p>
        We keep your data while your account exists. When you delete your account, we delete it and the personal
        data tied to it straight away, unless the law requires us to keep something. Copies that other
        members made of things you shared with them (for example a note they copied into their own notebook) stay
        with them. The counts PostHog holds stay, and nothing in them leads back to you. PostHog keeps
        recordings for 30 days, and the list of pages you opened until you ask us to delete it: email {mail}. Our nightly backup is
        locked with a password, kept in a private place for 30 days, and includes your email address but never your
        password. Backups held by our providers expire on their own schedule.
      </p>
    ),
  },
  {
    id: "rights",
    heading: "Your rights",
    body: (
      <>
        <p>
          Under India&rsquo;s Digital Personal Data Protection Act, 2023, you can ask us for a summary of the data we
          hold about you, ask us to correct or delete it, withdraw your consent, and nominate someone to act for you.
          You can edit your profile, change the visibility of your notes and approaches, and delete your own posts
          and notes yourself. To delete your account, go to Settings, then Account, then Delete account; it takes
          effect immediately. If you can&rsquo;t sign in, email {mail} from your account&rsquo;s address and we
          reply within 30 days.
        </p>
        <p>
          If you are not satisfied with our answer, you can complain to the Data Protection Board of India.
        </p>
      </>
    ),
  },
  {
    id: "security",
    heading: "Security",
    body: (
      <p>
        Connections are encrypted (HTTPS), every table is protected by row-level access rules, passwords are hashed
        and LeetCode sessions are encrypted. No system is perfectly secure. If you find a problem, please email {mail}.
      </p>
    ),
  },
  {
    id: "age",
    heading: "Age",
    body: (
      <p>
        Mahayuddh is for people aged 18 and over. If you are under 18, do not create an account. If we learn that
        we hold data about someone under 18 without a parent&rsquo;s or guardian&rsquo;s consent, we will delete it.
      </p>
    ),
  },
  {
    id: "changes",
    heading: "Changes",
    body: (
      <>
        <p>
          If we change this policy, we will update the date at the top. For changes that matter, we will tell you in
          the app or by email before they take effect.
        </p>
        <p>What changed in December 2026:</p>
        <ul>
          <li>
            Your profile page now shows other members the days you practised, how many questions you solved, your
            patterns and your ratings. You can hide each of them in Settings, then Privacy.
          </li>
          <li>The leaderboard shows other members your points and your ratings, from the sites you connected.</li>
          <li>People need an account to open your profile or anything you published.</li>
          <li>From 3 January 2027, PostHog gets a copy of the usage events, with a code in place of your account.</li>
          <li>
            PostHog counts the pages you open and records your visits, with what you type and what people write
            hidden. If you joined before 27 December 2026, 1 pm IST, this starts for you on 3 January 2027. You can turn it off
            in Settings, then Privacy.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "contact",
    heading: "Contact and grievances",
    body: (
      <p>
        Mahayuddh is run by {LEGAL.operator} ({LEGAL.operatorHandle}). For privacy questions, requests or
        grievances, email {mail}. See also our <Link href="/terms">Terms of Service</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Privacy Policy"
      path="/privacy"
      other={{ href: "/terms", label: "Terms of Service" }}
      intro={
        <p>
          This policy explains what Mahayuddh collects, why, who sees it, and what you can do about it. Mahayuddh is
          run by {LEGAL.operator}, an individual in {LEGAL.jurisdiction}. &ldquo;We&rdquo; in this policy means the
          operator.
        </p>
      }
      sections={sections}
    />
  );
}
