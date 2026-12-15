/**
 * Top 200 most commonly used passwords.
 * Covers the vast majority of credential-stuffing attacks.
 * Extend this list or replace with a larger dataset (e.g., top 10k from SecLists) as needed.
 */
export const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', 'password1234', 'password12345', 'password12345!',
  '123456', '1234567', '12345678', '123456789', '1234567890',
  '12345678901', '123456789012', 'qwerty', 'qwerty123', 'qwerty1234',
  'qwertyuiop', 'letmein', 'welcome', 'welcome1', 'welcome123',
  'monkey', 'monkey123', 'dragon', 'dragon123', 'master',
  'master123', 'login', 'abc123', 'abcdef', 'abcdefg',
  'abcdefgh', 'abcdefghi', 'abcdefghij', 'abcdefghijk', 'abcdefghijkl',
  'admin', 'admin123', 'admin1234', 'administrator', 'root',
  'toor', 'pass', 'test', 'guest', 'master',
  'changeme', 'changeme123', '123qwe', 'qwe123', 'trustno1',
  'iloveyou', 'sunshine', 'princess', 'football', 'baseball',
  'soccer', 'hockey', 'batman', 'shadow', 'michael',
  'jennifer', 'hunter', 'hunter2', 'hunter123', 'thomas',
  'charlie', 'george', 'jessica', 'pepper', 'zxcvbn',
  'zxcvbnm', 'asdfgh', 'asdfghjkl', 'asdf1234', '1q2w3e4r',
  '1q2w3e4r5t', '1qaz2wsx', '1qaz2wsx3edc', 'qazwsx', 'qazwsxedc',
  'passw0rd', 'p@ssw0rd', 'p@ssword', 'p@ssword1', 'pa$$word',
  'pa$$word1', 'pass1234', 'passwd', 'password!', 'password1!',
  'letmein123', 'access', 'access14', 'mustang', 'bailey',
  'shadow123', 'ashley', 'michael1', 'buster', 'daniel',
  'robert', 'jordan', 'andrew', 'joshua', 'matthew',
  'starwars', 'samsung', 'whatever', 'computer', 'internet',
  'harley', 'ginger', 'pepper123', 'freedom', 'thunder',
  'trustno1!', 'rangers', 'corvette', 'mercedes', 'chicken',
  'richard', 'diamond', 'knight', 'panther', 'midnight',
  'pokemon', 'superman', 'spiderman', 'ironman', 'wolverine',
  'warrior', 'killer', 'guitar', 'yankees', 'dallas',
  'eagles', 'steelers', 'cowboys', 'tigers', 'dolphins',
  'lakersss', 'jordan23', 'summer', 'winter', 'spring',
  'autumn', 'november', 'december', 'january', 'february',
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday',
  'saturday', 'sunday', 'chocolate', 'butterfly', 'phoenix',
  'hannah', 'amanda', 'nicole', 'samantha', 'madison',
  'twitter', 'facebook', 'linkedin', 'instagram', 'tiktok',
  'google', 'apple', 'amazon', 'microsoft', 'netflix',
  'fuckyou', 'asshole', 'biteme', 'dickhead', 'bullshit',
  'nothing', 'secret', 'lovely', 'flower', 'yellow',
  'orange', 'purple', 'silver', 'golden', 'dragon1',
  'abc12345', 'aaaaaa', 'aaaaaaa', 'aaaaaaaa', 'aaaaaaaaa',
  '000000', '0000000', '00000000', '111111', '1111111',
]);

export function isCommonPassword(password: string): boolean {
  return COMMON_PASSWORDS.has(password.toLowerCase());
}
