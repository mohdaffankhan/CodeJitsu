import type { SampleProblemData } from "../types/problem";

export const sampledpData: SampleProblemData = {
  title: "Climbing Stairs",
  description:
    "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
  difficulty: "EASY",
  tags: ["Dynamic Programming", "Math", "Memoization"],
  constraints: ["1 <= n <= 45"],
  hints:
    "To reach the nth step, you can either come from the (n-1)th step or the (n-2)th step.",
  editorial:
    "This is a classic dynamic programming problem. The number of ways to reach the nth step is the sum of the number of ways to reach the (n-1)th step and the (n-2)th step, forming a Fibonacci-like sequence.",
  testCases: [
    { input: "2", output: "2" },
    { input: "3", output: "3" },
    { input: "4", output: "5" },
  ],
  examples: [
    {
      input: { n: 2 },
      output: 2,
      explanation:
        "There are two ways to climb to the top:\n1. 1 step + 1 step\n2. 2 steps",
    },
    {
      input: { n: 3 },
      output: 3,
      explanation:
        "There are three ways to climb to the top:\n1. 1 step + 1 step + 1 step\n2. 1 step + 2 steps\n3. 2 steps + 1 step",
    },
    {
      input: { n: 4 },
      output: 5,
      explanation:
        "There are five ways to climb to the top:\n1. 1 step + 1 step + 1 step + 1 step\n2. 1 step + 1 step + 2 steps\n3. 1 step + 2 steps + 1 step\n4. 2 steps + 1 step + 1 step\n5. 2 steps + 2 steps",
    },
  ],
  codeSnippets: {
    javascript: `/**
* @param {number} n
* @return {number}
*/
function climbStairs(n) {
  // Write your code here
}

// Parse input and execute
const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

rl.on('line', (line) => {
  const n = parseInt(line.trim());
  const result = climbStairs(n);

  console.log(result);
  rl.close();
});`,
    python: `class Solution:
  def climbStairs(self, n: int) -> int:
      # Write your code here
      pass

# Input parsing
if __name__ == "__main__":
  import sys
  
  # Parse input
  n = int(sys.stdin.readline().strip())
  
  # Solve
  sol = Solution()
  result = sol.climbStairs(n)
  
  # Print result
  print(result)`,
    java: `import java.util.Scanner;

class Main {
  public int climbStairs(int n) {
      // Write your code here
      return 0;
  }
  
  public static void main(String[] args) {
      Scanner scanner = new Scanner(System.in);
      int n = Integer.parseInt(scanner.nextLine().trim());
      
      // Use Main class instead of Solution
      Main main = new Main();
      int result = main.climbStairs(n);
      
      System.out.println(result);
      scanner.close();
  }
}`,
  },
  referenceSolutions: {
    javascript: `/**
* @param {number} n
* @return {number}
*/
function climbStairs(n) {
  // Base cases
  if (n <= 2) {
    return n;
  }

  // Dynamic programming approach
  let dp = new Array(n + 1);
  dp[1] = 1;
  dp[2] = 2;

  for (let i = 3; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }

  return dp[n];

  /* Alternative approach with O(1) space
  let a = 1; // ways to climb 1 step
  let b = 2; // ways to climb 2 steps

  for (let i = 3; i <= n; i++) {
    let temp = a + b;
    a = b;
    b = temp;
  }

  return n === 1 ? a : b;
  */
}

// Parse input and execute
const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

rl.on('line', (line) => {
  const n = parseInt(line.trim());
  const result = climbStairs(n);

  console.log(result);
  rl.close();
});`,
    python: `class Solution:
  def climbStairs(self, n: int) -> int:
      # Base cases
      if n <= 2:
          return n
      
      # Dynamic programming approach
      dp = [0] * (n + 1)
      dp[1] = 1
      dp[2] = 2
      
      for i in range(3, n + 1):
          dp[i] = dp[i - 1] + dp[i - 2]
      
      return dp[n]
      
      # Alternative approach with O(1) space
      # a, b = 1, 2
      # 
      # for i in range(3, n + 1):
      #     a, b = b, a + b
      # 
      # return a if n == 1 else b

# Input parsing
if __name__ == "__main__":
  import sys
  
  # Parse input
  n = int(sys.stdin.readline().strip())
  
  # Solve
  sol = Solution()
  result = sol.climbStairs(n)
  
  # Print result
  print(result)`,
    java: `import java.util.Scanner;

class Main {
  public int climbStairs(int n) {
      // Base cases
      if (n <= 2) {
          return n;
      }
      
      // Dynamic programming approach
      int[] dp = new int[n + 1];
      dp[1] = 1;
      dp[2] = 2;
      
      for (int i = 3; i <= n; i++) {
          dp[i] = dp[i - 1] + dp[i - 2];
      }
      
      return dp[n];
      
      /* Alternative approach with O(1) space
      int a = 1; // ways to climb 1 step
      int b = 2; // ways to climb 2 steps
      
      for (int i = 3; i <= n; i++) {
          int temp = a + b;
          a = b;
          b = temp;
      }
      
      return n == 1 ? a : b;
      */
  }
  
  public static void main(String[] args) {
      Scanner scanner = new Scanner(System.in);
      int n = Integer.parseInt(scanner.nextLine().trim());
      
      // Use Main class instead of Solution
      Main main = new Main();
      int result = main.climbStairs(n);
      
      System.out.println(result);
      scanner.close();
  }
}`,
  },
};

// export const sampleStringProblem : SampleProblemData = {
//   title: "Valid Palindrome",
//   description:
//     "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers. Given a string s, return true if it is a palindrome, or false otherwise.",
//   difficulty: "EASY",
//   tags: ["String", "Two Pointers"],
//   constraints:
//     ["1 <= s.length <= 2 * 10^5\ns consists only of printable ASCII characters."],
//   hints:
//     "Consider using two pointers, one from the start and one from the end, moving towards the center.",
//   editorial:
//     "We can use two pointers approach to check if the string is a palindrome. One pointer starts from the beginning and the other from the end, moving towards each other.",
//   testCases: [
//     {
//       input: "A man, a plan, a canal: Panama",
//       output: "true",
//     },
//     {
//       input: "race a car",
//       output: "false",
//     },
//     {
//       input: " ",
//       output: "true",
//     },
//   ],
//   examples: [
//     {
//       input: 's = "A man, a plan, a canal: Panama"',
//       output: "true",
//       explanation: '"amanaplanacanalpanama" is a palindrome.',
//     },
//     {
//       input: 's = "A man, a plan, a canal: Panama"',
//       output: "true",
//       explanation: '"amanaplanacanalpanama" is a palindrome.',
//     },{
//       input: 's = "A man, a plan, a canal: Panama"',
//       output: "true",
//       explanation: '"amanaplanacanalpanama" is a palindrome.',
//     },
//   ],
//   codeSnippets: {
//     javascript: `/**
//  * @param {string} s
//  * @return {boolean}
//  */
// function isPalindrome(s) {
//   // Write your code here
// }

// // Add readline for dynamic input handling
// const readline = require('readline');
// const rl = readline.createInterface({
//   input: process.stdin,
//   output: process.stdout,
//   terminal: false
// });

// // Process input line
// rl.on('line', (line) => {
//   // Call solution with the input string
//   const result = isPalindrome(line);

//   // Output the result
//   console.log(result ? "true" : "false");
//   rl.close();
// });`,
//     python: `class Solution:
//   def isPalindrome(self, s: str) -> bool:
//       # Write your code here
//       pass

// # Input parsing
// if __name__ == "__main__":
//     import sys
//     # Read the input string
//     s = sys.stdin.readline().strip()

//     # Call solution
//     sol = Solution()
//     result = sol.isPalindrome(s)

//     # Output result
//     print(str(result).lower())  # Convert True/False to lowercase true/false`,
//     java: `import java.util.Scanner;

// public class Main {
//     public static String preprocess(String s) {
//         return s.replaceAll("[^a-zA-Z0-9]", "").toLowerCase();
//     }

//     public static boolean isPalindrome(String s) {

//     }

//     public static void main(String[] args) {
//         Scanner sc = new Scanner(System.in);
//         String input = sc.nextLine();

//         boolean result = isPalindrome(input);
//         System.out.println(result ? "true" : "false");
//     }
// }`,
//   },
//   referenceSolutions: {
//     javascript: `/**
//  * @param {string} s
//  * @return {boolean}
//  */
// function isPalindrome(s) {
//   // Convert to lowercase and remove non-alphanumeric characters
//   s = s.toLowerCase().replace(/[^a-z0-9]/g, '');

//   // Check if it's a palindrome
//   let left = 0;
//   let right = s.length - 1;

//   while (left < right) {
//     if (s[left] !== s[right]) {
//       return false;
//     }
//     left++;
//     right--;
//   }

//   return true;
// }

// // Add readline for dynamic input handling
// const readline = require('readline');
// const rl = readline.createInterface({
//   input: process.stdin,
//   output: process.stdout,
//   terminal: false
// });

// // Process input line
// rl.on('line', (line) => {
//   // Call solution with the input string
//   const result = isPalindrome(line);

//   // Output the result
//   console.log(result ? "true" : "false");
//   rl.close();
// });`,
//     python: `class Solution:
//   def isPalindrome(self, s: str) -> bool:
//       # Convert to lowercase and keep only alphanumeric characters
//       filtered_chars = [c.lower() for c in s if c.isalnum()]

//       # Check if it's a palindrome
//       return filtered_chars == filtered_chars[::-1]

// # Input parsing
// if __name__ == "__main__":
//     import sys
//     # Read the input string
//     s = sys.stdin.readline().strip()

//     # Call solution
//     sol = Solution()
//     result = sol.isPalindrome(s)

//     # Output result
//     print(str(result).lower())  # Convert True/False to lowercase true/false`,
//     java: `import java.util.Scanner;

// public class Main {
//     public static String preprocess(String s) {
//         return s.replaceAll("[^a-zA-Z0-9]", "").toLowerCase();
//     }

//     public static boolean isPalindrome(String s) {
//         s = preprocess(s);
//         int left = 0, right = s.length() - 1;

//         while (left < right) {
//             if (s.charAt(left) != s.charAt(right)) return false;
//             left++;
//             right--;
//         }

//         return true;
//     }

//     public static void main(String[] args) {
//         Scanner sc = new Scanner(System.in);
//         String input = sc.nextLine();

//         boolean result = isPalindrome(input);
//         System.out.println(result ? "true" : "false");
//     }
// }`,
//   },
// };

export const sampleMatrixProblem: SampleProblemData = {
  title: "Minimum Path Sum II with Obstacles",
  description:
    "You are given an `m x n` integer grid `grid` where each cell represents a cost to step on it. Some cells contain obstacles, denoted by `-1`, and cannot be traversed. You can only move **right** or **down** at any point in time. Return the minimum cost to reach the bottom-right cell from the top-left cell. If there is no such path, return `-1`.",
  difficulty: "HARD",
  tags: ["Dynamic Programming", "Matrix", "2D Array", "Grid"],
  constraints: [
    "1 <= m, n <= 100",
    "-1 <= grid[i][j] <= 1000",
    "grid[0][0] != -1 and grid[m-1][n-1] != -1",
  ],
  hints:
    "Use a 2D DP array to store the minimum cost at each cell, and skip updating paths that go through obstacles (-1).",
  editorial:
    "This is a standard DP problem with an obstacle check. You initialize the first row and column while skipping obstacles. Then fill in the rest of the DP table using the minimum of top or left cell, adding current cost. If a cell is unreachable due to obstacles, mark it accordingly.",
  testCases: [
    {
      input: "[[1,3,1],[1,-1,1],[4,2,1]]",
      output: "8",
    },
    {
      input: "[[1,2,3],[-1,-1,4],[7,6,5]]",
      output: "-1",
    },
    {
      input: "[[1]]",
      output: "1",
    },
  ],
  examples: [
    {
      input: "grid = [[1,3,1],[1,-1,1],[4,2,1]]",
      output: "8",
      explanation:
        "The optimal path is 1 → 3 → 1 → 1 → 2 → 1, skipping the obstacle -1.",
    },
    {
      input: "grid = [[1,2,3],[-1,-1,4],[7,6,5]]",
      output: "-1",
      explanation: "There is no valid path from top-left to bottom-right.",
    },
  ],
  codeSnippets: {
    javascript: `/**
 * @param {number[][]} grid
 * @return {number}
 */
function minPathSum(grid) {
  // Write your code here
}

const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  terminal: false
});

rl.on('line', (line) => {
  const grid = JSON.parse(line);
  const result = minPathSum(grid);
  console.log(result);
  rl.close();
});`,
    python: `class Solution:
  def minPathSum(self, grid: List[List[int]]) -> int:
      # Write your code here
      pass

if __name__ == "__main__":
    import sys, json
    grid = json.loads(sys.stdin.readline())
    sol = Solution()
    result = sol.minPathSum(grid)
    print(result)`,
    java: `import java.util.*;

public class Main {
    public static int minPathSum(int[][] grid) {
        // Write your code here
        return -1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String input = sc.nextLine();
        int[][] grid = new Gson().fromJson(input, int[][].class);
        System.out.println(minPathSum(grid));
    }
}`,
  },
  referenceSolutions: {
    javascript: `function minPathSum(grid) {
  const m = grid.length;
  const n = grid[0].length;
  const dp = Array.from({ length: m }, () => Array(n).fill(Infinity));
  
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (grid[i][j] === -1) continue;
      if (i === 0 && j === 0) dp[i][j] = grid[i][j];
      else {
        if (i > 0 && grid[i - 1][j] !== -1) dp[i][j] = Math.min(dp[i][j], dp[i - 1][j] + grid[i][j]);
        if (j > 0 && grid[i][j - 1] !== -1) dp[i][j] = Math.min(dp[i][j], dp[i][j - 1] + grid[i][j]);
      }
    }
  }

  return dp[m - 1][n - 1] === Infinity ? -1 : dp[m - 1][n - 1];
}`,
    python: `class Solution:
  def minPathSum(self, grid):
      m, n = len(grid), len(grid[0])
      dp = [[float('inf')] * n for _ in range(m)]

      for i in range(m):
          for j in range(n):
              if grid[i][j] == -1:
                  continue
              if i == 0 and j == 0:
                  dp[i][j] = grid[i][j]
              else:
                  if i > 0 and grid[i - 1][j] != -1:
                      dp[i][j] = min(dp[i][j], dp[i - 1][j] + grid[i][j])
                  if j > 0 and grid[i][j - 1] != -1:
                      dp[i][j] = min(dp[i][j], dp[i][j - 1] + grid[i][j])
      
      return -1 if dp[-1][-1] == float('inf') else dp[-1][-1]`,
    java: `import java.util.*;

public class Main {
    public static int minPathSum(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[][] dp = new int[m][n];
        for (int[] row : dp) Arrays.fill(row, Integer.MAX_VALUE);

        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (grid[i][j] == -1) continue;
                if (i == 0 && j == 0) dp[i][j] = grid[i][j];
                else {
                    if (i > 0 && grid[i - 1][j] != -1 && dp[i - 1][j] != Integer.MAX_VALUE)
                        dp[i][j] = Math.min(dp[i][j], dp[i - 1][j] + grid[i][j]);
                    if (j > 0 && grid[i][j - 1] != -1 && dp[i][j - 1] != Integer.MAX_VALUE)
                        dp[i][j] = Math.min(dp[i][j], dp[i][j - 1] + grid[i][j]);
                }
            }
        }

        return dp[m - 1][n - 1] == Integer.MAX_VALUE ? -1 : dp[m - 1][n - 1];
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String input = sc.nextLine();
        int[][] grid = new Gson().fromJson(input, int[][].class);
        System.out.println(minPathSum(grid));
    }
}`,
  },
};

// export const sampleRecursionProblem: SampleProblemData = {
//   title: "Regular Expression Matching",
//   description:
//     "Given an input string `s` and a pattern `p`, implement regular expression matching with support for `'.'` and `'*'` where:\n\n" +
//     " • `'.'` Matches any single character.\n" +
//     " • `'*'` Matches zero or more of the preceding element.\n\n" +
//     "The matching should cover the **entire** input string (not partial). Return `true` if `s` matches `p`, or `false` otherwise.",
//   difficulty: "HARD",
//   tags: ["String", "Dynamic Programming", "Recursion", "Backtracking"],
//   constraints: [
//     "0 <= s.length <= 20",
//     "0 <= p.length <= 30",
//     "s contains only lowercase English letters.",
//     "p contains only lowercase English letters, '.', and '*'.",
//     "Every '*' in `p` will have a valid preceding character (i.e., no leading `*`)."
//   ],
//   hints:
//     "Use recursion + memoization (top-down DP) or a bottom-up DP table `dp[i][j]` where `i` indexes `s` and `j` indexes `p`. Carefully handle `'*'` by either skipping zero occurrences or consuming one character if the preceding element matches.",
//   editorial:
//     "**Approach (Top-Down DP / Memoized Recursion):**\n" +
//     "1. Define `match(i, j)` = whether `s[i:]` matches `p[j:]`. We want `match(0, 0)`.\n" +
//     "2. **Base Case**: If `j == p.length`, return `i == s.length` (both must be exhausted).\n" +
//     "3. **Check First Character**: `firstMatch = (i < s.length) && (p[j] == s[i] || p[j] == '.')`.\n" +
//     "4. **Handle '*'**: If `(j+1 < p.length) && p[j+1] == '*'`, then two possibilities:\n" +
//     "   • **Use zero occurrences** of `p[j]`: return `match(i, j+2)`.\n" +
//     "   • **If firstMatch**, consume one `s[i]` and stay on the same pattern `j`: return `firstMatch && match(i+1, j)`.\n" +
//     "   Overall: `match(i, j) = match(i, j+2) || (firstMatch && match(i+1, j))`.\n" +
//     "5. **No '*'**: If no star follows, return `firstMatch && match(i+1, j+1)`.\n" +
//     "6. Memoize `(i, j)` outcomes in a 2D array `memo[i][j]` to avoid exponential recursion.\n" +
//     "\n" +
//     "**Bottom-Up DP Equivalent:**\n" +
//     "• Let `dp[i][j]` = whether `s[i:]` matches `p[j:]`. Fill from the bottom (i = s.length down to 0, j = p.length down to 0).\n" +
//     "• Base: `dp[s.length][p.length] = true`. If `j == p.length && i < s.length`, `dp[i][p.length] = false`.\n" +
//     "• Recurrence identical to above, using `dp[i][j] = (j+1 < p.length && p[j+1]=='*') ? (dp[i][j+2] || (firstMatch && dp[i+1][j])) : (firstMatch && dp[i+1][j+1])`.\n" +
//     "• Answer = `dp[0][0]`.",
//   testCases: [
//     {
//       input: "[\"aa\",\"a\"]",
//       output: "false"
//     },
//     {
//       input: "[\"aa\",\"a*\"]",
//       output: "true"
//     },
//     {
//       input: "[\"ab\",\".*\"]",
//       output: "true"
//     },
//     {
//       input: "[\"aab\",\"c*a*b\"]",
//       output: "true"
//     },
//     {
//       input: "[\"mississippi\",\"mis*is*p*.\"]",
//       output: "false"
//     }
//   ],
//   examples: [
//     {
//       input: "s = \"aa\", p = \"a\"",
//       output: "false",
//       explanation: "\"a\" cannot match both 'a's in \"aa\"."
//     },
//     {
//       input: "s = \"aa\", p = \"a*\"",
//       output: "true",
//       explanation: "\"*\" means zero or more of the preceding element 'a', so 'aa' matches 'a*'."
//     },
//     {
//       input: "s = \"ab\", p = \".*\"",
//       output: "true",
//       explanation: "\".*\" means \"zero or more (*) of any character (.)\", which can match \"ab\"."
//     },
//     {
//       input: "s = \"aab\", p = \"c*a*b\"",
//       output: "true",
//       explanation: "c* can match 0 'c's, a* can match 'aa', and 'b' matches 'b'."
//     },
//     {
//       input: "s = \"mississippi\", p = \"mis*is*p*.\"",
//       output: "false",
//       explanation: "No valid sequence of '*' expansions matches the full string."
//     }
//   ],
//   codeSnippets: {
//     javascript: `/**
//  * @param {string} s
//  * @param {string} p
//  * @return {boolean}
//  */
// function isMatch(s, p) {
//   const memo = {}; // key = i + ',' + j

//   function dfs(i, j) {
//     const key = i + ',' + j;
//     if (key in memo) return memo[key];

//     // Base: If pattern is exhausted, s must also be exhausted
//     if (j === p.length) {
//       return memo[key] = (i === s.length);
//     }

//     // Check first character match
//     const firstMatch = (i < s.length && (p[j] === s[i] || p[j] === '.'));

//     // Handle '*' at p[j+1]
//     if (j + 1 < p.length && p[j + 1] === '*') {
//       // Two options: skip "x*" or use one x (if firstMatch)
//       const skip = dfs(i, j + 2);
//       const use = firstMatch && dfs(i + 1, j);
//       return memo[key] = (skip || use);
//     }

//     // No '*', move both pointers if firstMatch
//     if (firstMatch) {
//       return memo[key] = dfs(i + 1, j + 1);
//     }
//     return memo[key] = false;
//   }

//   return dfs(0, 0);
// }

// // Read one line of JSON array: ["s", "p"]
// const readline = require('readline');
// const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
// rl.on('line', (line) => {
//   const [s, p] = JSON.parse(line);
//   const result = isMatch(s, p);
//   console.log(result ? "true" : "false");
//   rl.close();
// });`,
//     python: `class Solution:
//     def isMatch(self, s: str, p: str) -> bool:
//         from functools import lru_cache

//         @lru_cache(None)
//         def dfs(i: int, j: int) -> bool:
//             # If pattern exhausted, string must also be exhausted
//             if j == len(p):
//                 return i == len(s)

//             firstMatch = (i < len(s) and (p[j] == s[i] or p[j] == '.'))

//             # Handle '*' in p[j+1]
//             if j + 1 < len(p) and p[j + 1] == '*':
//                 # Skip x* or use one x (if firstMatch)
//                 return dfs(i, j + 2) or (firstMatch and dfs(i + 1, j))
//             else:
//                 return firstMatch and dfs(i + 1, j + 1)

//         return dfs(0, 0)

// if __name__ == "__main__":
//     import sys, json
//     # Read input JSON array: ["s", "p"]
//     s, p = json.loads(sys.stdin.readline())
//     sol = Solution()
//     ans = sol.isMatch(s, p)
//     print(str(ans).lower())  # "true" or "false"`,
//     java: `import java.util.*;
// import com.google.gson.*;

// public class Main {
//     static Map<String, Boolean> memo;

//     public static boolean isMatch(String s, String p) {
//         memo = new HashMap<>();
//         return dfs(s, p, 0, 0);
//     }

//     private static boolean dfs(String s, String p, int i, int j) {
//         String key = i + \",\" + j;
//         if (memo.containsKey(key)) return memo.get(key);

//         // If pattern exhausted, string must also be exhausted
//         if (j == p.length()) {
//             boolean ans = (i == s.length());
//             memo.put(key, ans);
//             return ans;
//         }

//         boolean firstMatch = (i < s.length() &&
//             (p.charAt(j) == s.charAt(i) || p.charAt(j) == '.'));

//         boolean ans;
//         // Handle '*' at p[j+1]
//         if (j + 1 < p.length() && p.charAt(j + 1) == '*') {
//             // Skip x* or use one x (if firstMatch)
//             ans = dfs(s, p, i, j + 2) || (firstMatch && dfs(s, p, i + 1, j));
//         } else {
//             ans = firstMatch && dfs(s, p, i + 1, j + 1);
//         }

//         memo.put(key, ans);
//         return ans;
//     }

//     public static void main(String[] args) {
//         Scanner sc = new Scanner(System.in);
//         String line = sc.nextLine();
//         // Input is a JSON array: ["s", "p"]
//         Gson gson = new Gson();
//         String[] arr = gson.fromJson(line, String[].class);
//         String s = arr[0], p = arr[1];
//         System.out.println(isMatch(s, p) ? "true" : "false");
//     }
// }`
//   },
//   referenceSolutions: {
//     javascript: `function isMatch(s, p) {
//   const memo = {};

//   function dfs(i, j) {
//     const key = i + ',' + j;
//     if (key in memo) return memo[key];
//     if (j === p.length) return memo[key] = (i === s.length);

//     const firstMatch = (i < s.length && (p[j] === s[i] || p[j] === '.'));

//     if (j + 1 < p.length && p[j + 1] === '*') {
//       const skip = dfs(i, j + 2);
//       const use  = firstMatch && dfs(i + 1, j);
//       return memo[key] = (skip || use);
//     } else {
//       return memo[key] = firstMatch && dfs(i + 1, j + 1);
//     }
//   }

//   return dfs(0, 0);
// }

// const readline = require('readline');
// const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
// rl.on('line', (line) => {
//   const [s, p] = JSON.parse(line);
//   console.log(isMatch(s, p) ? "true" : "false");
//   rl.close();
// });`,
//     python: `class Solution:
//     def isMatch(self, s: str, p: str) -> bool:
//         from functools import lru_cache

//         @lru_cache(None)
//         def dfs(i: int, j: int) -> bool:
//             if j == len(p):
//                 return i == len(s)
//             firstMatch = (i < len(s) and (p[j] == s[i] or p[j] == '.'))
//             if j + 1 < len(p) and p[j + 1] == '*':
//                 return dfs(i, j + 2) or (firstMatch and dfs(i + 1, j))
//             else:
//                 return firstMatch and dfs(i + 1, j + 1)

//         return dfs(0, 0)

// if __name__ == "__main__":
//     import sys, json
//     s, p = json.loads(sys.stdin.readline())
//     sol = Solution()
//     print(str(sol.isMatch(s, p)).lower())`,
//     java: `import java.util.*;
// import com.google.gson.*;

// public class Main {
//     static Map<String, Boolean> memo;

//     public static boolean isMatch(String s, String p) {
//         memo = new HashMap<>();
//         return dfs(s, p, 0, 0);
//     }

//     private static boolean dfs(String s, String p, int i, int j) {
//         String key = i + \",\" + j;
//         if (memo.containsKey(key)) return memo.get(key);

//         if (j == p.length()) {
//             boolean ans = (i == s.length());
//             memo.put(key, ans);
//             return ans;
//         }

//         boolean firstMatch = (i < s.length() &&
//             (p.charAt(j) == s.charAt(i) || p.charAt(j) == '.'));

//         boolean ans;
//         if (j + 1 < p.length() && p.charAt(j + 1) == '*') {
//             ans = dfs(s, p, i, j + 2) || (firstMatch && dfs(s, p, i + 1, j));
//         } else {
//             ans = firstMatch && dfs(s, p, i + 1, j + 1);
//         }

//         memo.put(key, ans);
//         return ans;
//     }

//     public static void main(String[] args) {
//         Scanner sc = new Scanner(System.in);
//         String line = sc.nextLine();
//         Gson gson = new Gson();
//         String[] arr = gson.fromJson(line, String[].class);
//         String s = arr[0], p = arr[1];
//         System.out.println(isMatch(s, p) ? "true" : "false");
//     }
// }`
//   }
// };

// export const sampleStringProblem: SampleProblemData = {
//   title: "N-Queens II",
//   description:
//     "The N-Queens problem asks: how many ways can you place `n` queens on an `n × n` chessboard so that no two queens attack each other? A queen attacks along its row, column, and both diagonals. Given an integer `n`, return the number of distinct solutions.",
//   difficulty: "HARD",
//   tags: ["Backtracking", "DFS", "Bitmask"],
//   constraints: [
//     "1 <= n <= 14"
//   ],
//   hints:
//     "Use backtracking to place one queen per row. Keep track of occupied columns, and both diagonals. For faster counting, you can use bitmasks to represent occupied columns and diagonals.",
//   editorial:
//     "A classic backtracking approach:\n" +
//     "1. Use a helper `solve(row)` that attempts to place a queen in `row`.\n" +
//     "2. Maintain three sets (or bitmasks): `columns`, `diag1`, and `diag2`.  \n" +
//     "   • `columns` tracks which columns are occupied.  \n" +
//     "   • `diag1` tracks \"row + col\" diagonals.  \n" +
//     "   • `diag2` tracks \"row - col + (n-1)\" diagonals.  \n" +
//     "3. For each column `c` in `[0..n-1]`, if `c` is not in `columns`, `row+c` not in `diag1`, and `row-c+(n-1)` not in `diag2`, place a queen at `(row,c)` by adding these to the sets (or setting bits).  \n" +
//     "   Then recurse to `solve(row+1)`.  \n" +
//     "4. When `row == n`, you’ve placed all n queens without conflict, so increment the global count.  \n" +
//     "5. Backtrack by removing `(row,c)` from the sets (or clearing bits).\n\n" +
//     "**Bitmask Optimization:** Instead of sets, keep three integers:\n" +
//     "• `cols` for occupied columns.  \n" +
//     "• `d1` for occupied \"row+col\" diagonals.  \n" +
//     "• `d2` for occupied \"row-col+(n-1)\" diagonals.  \n" +
//     "Then at each row, compute `available = (~(cols | d1 | d2)) & ((1 << n) - 1)` to get all free columns in bit form.  \n" +
//     "Iterate: `pos = available & -available` picks the lowest set bit; then update:\n" +
//     "  `cols2 = cols | pos`\n" +
//     "  `d12 = (d1 | pos) << 1`\n" +
//     "  `d22 = (d2 | pos) >> 1`\n" +
//     "Recurse with `(row+1, cols2, d12, d22)`, and clear `pos` from `available`: `available ^= pos`.\n\n" +
//     "This bitmask approach runs very quickly for `n <= 14`.\n",
//   testCases: [
//     {
//       input: "4",
//       output: "2"
//     },
//     {
//       input: "1",
//       output: "1"
//     },
//     {
//       input: "8",
//       output: "92"
//     }
//   ],
//   examples: [
//     {
//       input: "n = 4",
//       output: "2",
//       explanation:
//         "There are two solutions for 4×4:\n" +
//         "Solution 1:\n" +
//         "  . Q . .\n" +
//         "  . . . Q\n" +
//         "  Q . . .\n" +
//         "  . . Q .\n" +
//         "Solution 2:\n" +
//         "  . . Q .\n" +
//         "  Q . . .\n" +
//         "  . . . Q\n" +
//         "  . Q . ."
//     },
//     {
//       input: "n = 1",
//       output: "1",
//       explanation: "A single cell can only place one queen."
//     }
//   ],
//   codeSnippets: {
//     javascript: `/**
//  * @param {number} n
//  * @return {number}
//  */
// function totalNQueens(n) {
//   let count = 0;

//   function backtrack(row, cols, d1, d2) {
//     if (row === n) {
//       count++;
//       return;
//     }
//     // bits representing free columns
//     let available = (~(cols | d1 | d2)) & ((1 << n) - 1);
//     while (available) {
//       // pick the rightmost free position
//       const pos = available & -available;
//       // mark this column and diagonals, then go to next row
//       backtrack(
//         row + 1,
//         cols | pos,
//         (d1 | pos) << 1,
//         (d2 | pos) >> 1
//       );
//       // remove pos from available
//       available ^= pos;
//     }
//   }

//   backtrack(0, 0, 0, 0);
//   return count;
// }

// // Read single integer n from stdin
// const readline = require('readline');
// const rl = readline.createInterface({
//   input: process.stdin,
//   output: process.stdout,
//   terminal: false
// });

// rl.on('line', (line) => {
//   const n = parseInt(line.trim(), 10);
//   console.log(totalNQueens(n));
//   rl.close();
// });`,
//     python: `class Solution:
//     def totalNQueens(self, n: int) -> int:
//         self.count = 0

//         def backtrack(row, cols, d1, d2):
//             if row == n:
//                 self.count += 1
//                 return
//             # bits representing all free columns
//             available = (~(cols | d1 | d2)) & ((1 << n) - 1)
//             while available:
//                 pos = available & -available
//                 # place queen at pos, update columns and diagonals
//                 backtrack(
//                     row + 1,
//                     cols | pos,
//                     (d1 | pos) << 1,
//                     (d2 | pos) >> 1
//                 )
//                 # remove this bit
//                 available &= available - 1

//         backtrack(0, 0, 0, 0)
//         return self.count

// if __name__ == "__main__":
//     import sys
//     n = int(sys.stdin.readline().strip())
//     sol = Solution()
//     print(sol.totalNQueens(n))`,
//     java: `import java.util.*;

// public class Main {
//     private int count;

//     public int totalNQueens(int n) {
//         count = 0;
//         backtrack(0, 0, 0, 0, n);
//         return count;
//     }

//     private void backtrack(int row, int cols, int d1, int d2, int n) {
//         if (row == n) {
//             count++;
//             return;
//         }
//         int available = (~(cols | d1 | d2)) & ((1 << n) - 1);
//         while (available != 0) {
//             int pos = available & (-available);
//             backtrack(
//                 row + 1,
//                 cols | pos,
//                 (d1 | pos) << 1,
//                 (d2 | pos) >> 1,
//                 n
//             );
//             available &= (available - 1);
//         }
//     }

//     public static void main(String[] args) {
//         Scanner sc = new Scanner(System.in);
//         int n = Integer.parseInt(sc.nextLine().trim());
//         Main solver = new Main();
//         System.out.println(solver.totalNQueens(n));
//     }
// }`
//   },
//   referenceSolutions: {
//     javascript: `function totalNQueens(n) {
//   let count = 0;

//   function backtrack(row, cols, d1, d2) {
//     if (row === n) {
//       count++;
//       return;
//     }
//     let available = (~(cols | d1 | d2)) & ((1 << n) - 1);
//     while (available) {
//       const pos = available & -available;
//       backtrack(
//         row + 1,
//         cols | pos,
//         (d1 | pos) << 1,
//         (d2 | pos) >> 1
//       );
//       available ^= pos;
//     }
//   }

//   backtrack(0, 0, 0, 0);
//   return count;
// }

// const readline = require('readline');
// const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
// rl.on('line', (line) => {
//   const n = parseInt(line.trim(), 10);
//   console.log(totalNQueens(n));
//   rl.close();
// });`,
//     python: `class Solution:
//     def totalNQueens(self, n: int) -> int:
//         self.count = 0

//         def backtrack(row, cols, d1, d2):
//             if row == n:
//                 self.count += 1
//                 return
//             available = (~(cols | d1 | d2)) & ((1 << n) - 1)
//             while available:
//                 pos = available & -available
//                 backtrack(
//                     row + 1,
//                     cols | pos,
//                     (d1 | pos) << 1,
//                     (d2 | pos) >> 1
//                 )
//                 available &= (available - 1)

//         backtrack(0, 0, 0, 0)
//         return self.count

// if __name__ == "__main__":
//     import sys
//     n = int(sys.stdin.readline().strip())
//     sol = Solution()
//     print(sol.totalNQueens(n))`,
//     java: `import java.util.*;

// public class Main {
//     private int count;

//     public int totalNQueens(int n) {
//         count = 0;
//         backtrack(0, 0, 0, 0, n);
//         return count;
//     }

//     private void backtrack(int row, int cols, int d1, int d2, int n) {
//         if (row == n) {
//             count++;
//             return;
//         }
//         int available = (~(cols | d1 | d2)) & ((1 << n) - 1);
//         while (available != 0) {
//             int pos = available & (-available);
//             backtrack(
//                 row + 1,
//                 cols | pos,
//                 (d1 | pos) << 1,
//                 (d2 | pos) >> 1,
//                 n
//             );
//             available &= (available - 1);
//         }
//     }

//     public static void main(String[] args) {
//         Scanner sc = new Scanner(System.in);
//         int n = Integer.parseInt(sc.nextLine().trim());
//         Main solver = new Main();
//         System.out.println(solver.totalNQueens(n));
//     }
// }`
//   }
// };

export const sampleStringProblem: SampleProblemData = {
  title: "Word Search II",
  description:
    "Given an `m x n` board of characters `board` and a list of strings `words`, return _all_ words on the board. Each word must be constructed from letters of sequentially adjacent cells (horizontally or vertically neighboring). The same letter cell may not be used more than once in a single word. You can return the words in **any order**.  ",
  difficulty: "HARD",
  tags: ["Trie", "Backtracking", "DFS", "Matrix"],
  constraints: [
    "m == board.length",
    "n == board[i].length",
    "1 <= m, n <= 12",
    "board[i][j] is a lowercase English letter.",
    "1 <= words.length <= 3 × 10⁴",
    "1 <= words[i].length <= 10",
    "words[i] consists of lowercase English letters.",
    "All the strings of words are **distinct**.",
  ],
  hints:
    "1. Build a Trie (prefix tree) out of `words`.\n" +
    "2. For each cell in `board`, start a DFS that follows paths down the Trie.\n" +
    "3. Whenever you reach a Trie node marked as a complete word, add it to results and mark it so you don’t add duplicates.\n" +
    "4. During DFS, mark visited cells by temporarily changing `board[i][j]` to `'#'` and restore it on backtrack.\n" +
    "5. Prune branches early if the current path does not match any prefix in the Trie.",
  editorial:
    "**Approach (Trie + Backtracking):**\n" +
    "1. **Build a Trie** out of the entire `words` list. Each node has:\n" +
    "   • A `children` map from `char` → `TrieNode`.\n" +
    "   • A `word` string field that’s non-empty only at the node corresponding to the end of a word.\n" +
    "2. **DFS from each board cell** `(i, j)`:\n" +
    "   • Let `c = board[i][j]`. If `c` is `'#'` or `TrieNode.children[c]` is `undefined`, return immediately.\n" +
    "   • Otherwise, move `node = node.children[c]`. If `node.word` is non-empty, push it into `results` and set `node.word = ''` to avoid duplicates.\n" +
    "   • Temporarily set `board[i][j] = '#'` to mark visited.\n" +
    "   • Recurse into its 4 neighbors (`i+1,j`, `i-1,j`, `i,j+1`, `i,j-1`) with the updated `node`.\n" +
    "   • After exploring, restore `board[i][j] = c`.\n" +
    "3. **Complexity:**  \n" +
    "   - Building the Trie: O(total letters in `words`).  \n" +
    "   - DFS: Each cell at most explores 4 directions, but pruned by the Trie. Worst-case complexity ~O(m·n·4ⁿ) is pruned heavily, and actual run time is acceptable for `m,n ≤ 12` and `words[i].length ≤ 10`.\n" +
    "4. **Result** is the collected list of words found.\n",
  testCases: [
    {
      input:
        '[[["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]],["oath","pea","eat","rain"]]',
      output: '["oath","eat"]',
    },
    {
      input: '[[["a","b"],["c","d"]],["abcb"]]',
      output: "[]",
    },
    {
      input: '[[["a","a"],["a","a"]],["aa","aaa","aaaa","aaaaa"]]',
      output: '["aa","aaa","aaaa"]',
    },
  ],
  examples: [
    {
      input:
        'board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], words = ["oath","pea","eat","rain"]',
      output: '["eat","oath"]',
      explanation:
        "`eat` can be formed: (1,1)→(1,2)→(0,2). `oath` can be formed: (0,0)→(1,0)→(2,1)→(1,1). `rain` and `pea` cannot be formed.",
    },
    {
      input: 'board = [["a","b"],["c","d"]], words = ["abcb"]',
      output: "[]",
      explanation: 'No valid path spells "abcb" without reusing a cell.',
    },
    {
      input:
        'board = [["a","a"],["a","a"]], words = ["aa","aaa","aaaa","aaaaa"]',
      output: '["aa","aaa","aaaa"]',
      explanation:
        '"aa" can be found in multiple ways, but only counted once; "aaa" and "aaaa" can be found. "aaaaa" cannot be formed because board has only 4 cells.',
    },
  ],
  codeSnippets: {
    javascript: `/**
 * @param {character[][]} board
 * @param {string[]} words
 * @return {string[]}
 */
function findWords(board, words) {
  const m = board.length;
  const n = board[0].length;
  const result = [];

  // Build Trie
  class TrieNode {
    constructor() {
      this.children = {};
      this.word = null;
    }
  }
  const root = new TrieNode();
  for (const w of words) {
    let node = root;
    for (const c of w) {
      if (!node.children[c]) node.children[c] = new TrieNode();
      node = node.children[c];
    }
    node.word = w;
  }

  // DFS helper
  function dfs(i, j, node) {
    if (
      i < 0 ||
      i >= m ||
      j < 0 ||
      j >= n ||
      board[i][j] === '#' ||
      !node.children[board[i][j]]
    ) {
      return;
    }
    const c = board[i][j];
    node = node.children[c];
    if (node.word !== null) {
      result.push(node.word);
      node.word = null; // de-duplicate
    }

    board[i][j] = '#'; // mark visited
    dfs(i + 1, j, node);
    dfs(i - 1, j, node);
    dfs(i, j + 1, node);
    dfs(i, j - 1, node);
    board[i][j] = c; // restore
  }

  // Start DFS from each cell
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      dfs(i, j, root);
    }
  }

  return result;
}

// Read one line of JSON input: [board, words]
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
  const [board, words] = JSON.parse(line);
  const ans = findWords(board, words);
  // You may return in any order
  console.log(JSON.stringify(ans));
  rl.close();
});`,
    python: `class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        m, n = len(board), len(board[0])
        result = []

        # Build Trie
        trie = {}
        for w in words:
            node = trie
            for c in w:
                if c not in node:
                    node[c] = {}
                node = node[c]
            node["#"] = w  # store word at end

        def dfs(i, j, node):
            if (
                i < 0 or i >= m or
                j < 0 or j >= n or
                board[i][j] == "#" or
                board[i][j] not in node
            ):
                return
            c = board[i][j]
            next_node = node[c]
            if "#" in next_node:
                result.append(next_node["#"])
                del next_node["#"]  # avoid duplicating

            board[i][j] = "#"  # mark visited
            for dx, dy in [(1,0),(-1,0),(0,1),(0,-1)]:
                dfs(i + dx, j + dy, next_node)
            board[i][j] = c  # restore

        for i in range(m):
            for j in range(n):
                dfs(i, j, trie)

        return result

if __name__ == "__main__":
    import sys, json
    data = json.loads(sys.stdin.readline())
    board, words = data[0], data[1]
    sol = Solution()
    ans = sol.findWords(board, words)
    # Any order is acceptable
    print(json.dumps(ans))`,
    java: `import java.util.*;
import com.google.gson.*;

public class Main {
    static class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        String word = null;
    }

    private static void insert(TrieNode root, String w) {
        TrieNode node = root;
        for (char c : w.toCharArray()) {
            node.children.putIfAbsent(c, new TrieNode());
            node = node.children.get(c);
        }
        node.word = w;
    }

    private static void dfs(char[][] board, int i, int j, TrieNode node, List<String> res) {
        int m = board.length, n = board[0].length;
        if (i < 0 || i >= m || j < 0 || j >= n || board[i][j] == '#' || !node.children.containsKey(board[i][j])) {
            return;
        }
        char c = board[i][j];
        TrieNode nextNode = node.children.get(c);
        if (nextNode.word != null) {
            res.add(nextNode.word);
            nextNode.word = null; // avoid duplicates
        }

        board[i][j] = '#'; // mark visited
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        for (int[] d : dirs) {
            dfs(board, i + d[0], j + d[1], nextNode, res);
        }
        board[i][j] = c; // restore
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine();
        Gson gson = new Gson();
        // Input: [board, words]
        JsonArray arr = JsonParser.parseString(line).getAsJsonArray();
        char[][] board = gson.fromJson(arr.get(0), char[][].class);
        String[] wordsArr = gson.fromJson(arr.get(1), String[].class);
        List<String> words = Arrays.asList(wordsArr);

        TrieNode root = new TrieNode();
        for (String w : words) {
            insert(root, w);
        }

        List<String> res = new ArrayList<>();
        int m = board.length, n = board[0].length;
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                dfs(board, i, j, root, res);
            }
        }
        // Output JSON array of found words
        System.out.println(gson.toJson(res));
    }
}`,
  },
  referenceSolutions: {
    javascript: `function findWords(board, words) {
  const m = board.length;
  const n = board[0].length;
  const result = [];

  class TrieNode {
    constructor() {
      this.children = {};
      this.word = null;
    }
  }
  const root = new TrieNode();
  for (const w of words) {
    let node = root;
    for (const c of w) {
      if (!node.children[c]) node.children[c] = new TrieNode();
      node = node.children[c];
    }
    node.word = w;
  }

  function dfs(i, j, node) {
    if (
      i < 0 ||
      i >= m ||
      j < 0 ||
      j >= n ||
      board[i][j] === '#' ||
      !node.children[board[i][j]]
    ) {
      return;
    }
    const c = board[i][j];
    node = node.children[c];
    if (node.word !== null) {
      result.push(node.word);
      node.word = null;
    }

    board[i][j] = '#';
    dfs(i + 1, j, node);
    dfs(i - 1, j, node);
    dfs(i, j + 1, node);
    dfs(i, j - 1, node);
    board[i][j] = c;
  }

  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      dfs(i, j, root);
    }
  }

  return result;
}

const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
  const [board, words] = JSON.parse(line);
  const ans = findWords(board, words);
  console.log(JSON.stringify(ans));
  rl.close();
});`,
    python: `class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        m, n = len(board), len(board[0])
        result = []

        trie = {}
        for w in words:
            node = trie
            for c in w:
                if c not in node:
                    node[c] = {}
                node = node[c]
            node["#"] = w

        def dfs(i, j, node):
            if (
                i < 0 or i >= m or
                j < 0 or j >= n or
                board[i][j] == "#" or
                board[i][j] not in node
            ):
                return
            c = board[i][j]
            next_node = node[c]
            if "#" in next_node:
                result.append(next_node["#"])
                del next_node["#"]

            board[i][j] = "#"
            for dx, dy in [(1,0),(-1,0),(0,1),(0,-1)]:
                dfs(i + dx, j + dy, next_node)
            board[i][j] = c

        for i in range(m):
            for j in range(n):
                dfs(i, j, trie)

        return result

if __name__ == "__main__":
    import sys, json
    data = json.loads(sys.stdin.readline())
    board, words = data[0], data[1]
    sol = Solution()
    ans = sol.findWords(board, words)
    print(json.dumps(ans))`,
    java: `import java.util.*;
import com.google.gson.*;

public class Main {
    static class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        String word = null;
    }

    private static void insert(TrieNode root, String w) {
        TrieNode node = root;
        for (char c : w.toCharArray()) {
            node.children.putIfAbsent(c, new TrieNode());
            node = node.children.get(c);
        }
        node.word = w;
    }

    private static void dfs(char[][] board, int i, int j, TrieNode node, List<String> res) {
        int m = board.length, n = board[0].length;
        if (i < 0 || i >= m || j < 0 || j >= n || board[i][j] == '#' || !node.children.containsKey(board[i][j])) {
            return;
        }
        char c = board[i][j];
        TrieNode nextNode = node.children.get(c);
        if (nextNode.word != null) {
            res.add(nextNode.word);
            nextNode.word = null;
        }

        board[i][j] = '#';
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        for (int[] d : dirs) {
            dfs(board, i + d[0], j + d[1], nextNode, res);
        }
        board[i][j] = c;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String line = sc.nextLine();
        Gson gson = new Gson();
        JsonArray arr = JsonParser.parseString(line).getAsJsonArray();
        char[][] board = gson.fromJson(arr.get(0), char[][].class);
        String[] wordsArr = gson.fromJson(arr.get(1), String[].class);
        List<String> words = Arrays.asList(wordsArr);

        TrieNode root = new TrieNode();
        for (String w : words) {
            insert(root, w);
        }

        List<String> res = new ArrayList<>();
        int m = board.length, n = board[0].length;
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                dfs(board, i, j, root, res);
            }
        }
        System.out.println(gson.toJson(res));
    }
}`,
  },
};
