export const CODE_SNIPPETS: Record<string, string> = {
  JAVASCRIPT: `
/**
* @param {number} a
* @param {number} b
* @return {number}
*/
function sumTwoIntegers(a, b) {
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
  const [a, b] = line.trim().split(' ').map(Number);
  const result = sumTwoIntegers(a, b);
  console.log(result);
  rl.close();
});
        `,

  PYTHON: `
class Solution:
  def sumTwoIntegers(self, a: int, b: int) -> int:
      # Write your code here
      pass

# Input parsing
if __name__ == "__main__":
  import sys
  a, b = map(int, sys.stdin.readline().strip().split())
  sol = Solution()
  result = sol.sumTwoIntegers(a, b)
  print(result)
        `,

  JAVA: `
import java.util.Scanner;

class Main {
  public int sumTwoIntegers(int a, int b) {
      // Write your code here
      return 0;
  }

  public static void main(String[] args) {
      Scanner scanner = new Scanner(System.in);
      String[] inputs = scanner.nextLine().trim().split(" ");
      int a = Integer.parseInt(inputs[0]);
      int b = Integer.parseInt(inputs[1]);
      Main main = new Main();
      int result = main.sumTwoIntegers(a, b);
      System.out.println(result);
      scanner.close();
  }
}
        `,
};

export const LANGUAGES = ["JAVASCRIPT", "PYTHON", "JAVA"];
