// Player names: what people see instead of a player ID. A player may choose any name; until they do,
// their name comes from their ID, so the same secret phrase gives the same starting name on every device.
// Names are not unique and prove nothing: records and trust rest on the ID.

import { fromBase32, isId } from "./keys.js";
import { WORDS } from "./words-en.js";

// 64 friendly words each (4096 names), chosen so that no pairing reads as rude.
const ADJECTIVES = (
  "amber brave breezy bright bouncy calm cheerful clever cosmic cozy crimson curious dapper daring dreamy " +
  "eager fancy frosty gentle gleaming glowing golden happy honest humble jolly keen kind lively lucky lunar " +
  "mellow merry mighty minty misty mossy nifty nimble noble peppy plucky polite quick quiet rosy rusty " +
  "silver snowy sparkly spry starry sunny swift tidy tiny velvet vivid wandering whimsical witty zesty " +
  "patient sunlit"
).split(" ");
const NOUNS = (
  "acorn badger beetle biscuit button cactus clover comet cricket dolphin dumpling ember falcon feather " +
  "fern galaxy garnet gecko hazel heron iceberg jigsaw kettle kite koala lagoon lantern lynx maple meadow " +
  "moose muffin nebula newt nutmeg orchid otter owl panda pebble penguin pinecone pretzel puddle puffin " +
  "quill quokka raven ripple rocket saffron sparrow sprout teapot thimble tulip turtle umbrella voyager " +
  "waffle walrus willow yak zebra"
).split(" ");

/** @param {string} word */
const capital = (word) => word[0].toUpperCase() + word.slice(1);

/** The starting name for a player ID, such as "Amber Otter". @param {string} id */
export function defaultName(id) {
  const bytes = fromBase32(id);
  return `${capital(ADJECTIVES[bytes[0] % 64])} ${capital(NOUNS[bytes[1] % 64])}`;
}

/**
 * Tidy a chosen name: trimmed, single spaces, no control characters, at most 40 characters.
 * Returns "" if nothing is left.
 * @param {unknown} name
 */
export function tidyName(name) {
  if (typeof name !== "string") return "";
  return name.replace(/[\p{Cc}\p{Cf}]/gu, "").replace(/\s+/g, " ").trim().slice(0, 40).trim();
}

export const NAME_WORDS = { ADJECTIVES, NOUNS };

// A game's site name: a few plain words made from its ID, so a link reads like
// https://coffee-path-plate-goose.relay.endlessmind.com/ in place of 52 letters and digits. The recipe is
// fixed for good, since a game's link depends on it: the SHA-256 of the ID's 52 characters, read as one
// big-endian number, written in base SITE_LIST.length, its four lowest digits giving the four words, lowest
// first. SITE_LIST is the BIP39 list without the words below, which could embarrass a maker in a link
// or make it look like spam: 1785 words, so four of them hold about 43.2 bits.
const NOT_IN_SITES = new Set((
  "abandon abuse access accident account accuse addict adult affair afraid alarm alcohol alien anger " +
  "angry anxiety armed army arrest assault asthma attack auction audit aunt awful awkward baby " +
  "bachelor bargain battle betray bitter blade blame blast bleak bless blind blood body bomb bone " +
  "bonus boring boss boy brother budget bullet bunker burden buyer cancel cannon cash casino cheap " +
  "chronic cigar click clinic congress cousin crash crazy credit crime cruel crush cry dad damage " +
  "danger daughter demise denial dentist deny deposit despair destroy diet disagree disease dismiss " +
  "disorder divorce dizzy doctor domain donkey donor dose drastic drill dumb dutch enemy error evil " +
  "execute exile expire false fat fatal father fatigue fault federal fee female fever flush fury " +
  "garbage gloom goddess gospel govern grief guilt gun hard harsh hazard hip hole horror hospital hurt " +
  "husband ill illegal illness immune income infant inflict inhale inject injury inmate insane install " +
  "invest jealous junk kick kid kidney kiss knife lady lawsuit lazy liar license loan lonely lottery " +
  "mad maid mail man marriage misery mistake mom mother naive nasty negative neglect nephew nuclear " +
  "nurse obey odor offer olympic orphan panic payment penalty pig pill pistol police poverty price " +
  "prison prize problem profit punch purchase refuse regret reject reward rifle riot rude sad sadness " +
  "satoshi scare secret security senior shock shoot sibling sick siege sister skull slam smoke sniff " +
  "soldier spoil stomach strike struggle suffer suspect swear symptom tobacco toddler toilet token " +
  "tragic trap trash trouble ugly unable uncle unfair unhappy update upgrade upset useless verify " +
  "vicious virus wage warfare weapon weird wet wife wine winner woman worry wreck wrong"
).split(" "));
const SITE_LIST = WORDS.filter((word) => !NOT_IN_SITES.has(word));
const SITE_SET = new Set(SITE_LIST);
const SITE_WORDS = 4;

/**
 * The site name made from an ID, such as "coffee-path-plate-goose". The same ID gives the same words
 * everywhere, forever. See "Site names" in specs/PROTOCOL.md.
 * @param {string} id
 */
export async function siteWords(id) {
  if (!isId(id)) throw new Error(`${id} is not an ID.`);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(id)));
  let number = hash.reduce((n, byte) => (n << 8n) | BigInt(byte), 0n);
  const size = BigInt(SITE_LIST.length);
  const words = [];
  for (let i = 0; i < SITE_WORDS; i++) {
    words.push(SITE_LIST[Number(number % size)]);
    number /= size;
  }
  return words.join("-");
}

/** Whether a name could be a site name made by siteWords: four words of its list, joined by hyphens. @param {string} name */
export function isSiteWords(name) {
  const words = name.split("-");
  return words.length === SITE_WORDS && words.every((word) => SITE_SET.has(word));
}

export const SITE_NAMES = { NOT_IN_SITES, SITE_LIST };


/**
 * A game's site, short enough for a person to compare on two screens: the address's host (and port), with
 * an ID at its start (a game's long address at a relay or a host) cut to its first and last four
 * characters, such as "abcd...wxyz.relay.endlessmind.com". Any other site, a site name such as
 * "coffee-path-plate-goose.relay.endlessmind.com" among them, is shown as it is.
 * @param {string} address
 */
export function shortSite(address) {
  const host = new URL(address).host;
  const first = host.split(".")[0];
  return isId(first) ? `${first.slice(0, 4)}...${first.slice(-4)}${host.slice(first.length)}` : host;
}
