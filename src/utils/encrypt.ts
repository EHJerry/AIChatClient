// 加密工具类
// 注意：密码加盐和哈希应由后端处理，前端仅提供基础加密能力
export class EncryptUtil {
  /**
   * 检查 crypto.subtle 是否可用
   * @returns true 表示可用，false 表示不可用
   */
  public static isCryptoAvailable(): boolean {
    return typeof window !== 'undefined' && 
           typeof crypto !== 'undefined' && 
           typeof crypto.subtle !== 'undefined';
  }

  /**
   * 使用SHA-256哈希字符串
   * @param text 要哈希的文本
   * @returns 哈希后的十六进制字符串
   */
  public static async sha256(text: string): Promise<string> {
    if (!this.isCryptoAvailable()) {
      console.warn('crypto.subtle is not available, using fallback SHA-256 implementation');
      return this.fallbackSha256(text);
    }

    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return this.hexString(hash);
  }

  /**
   * 纯JavaScript实现的SHA-256算法（降级方案）
   * 参考FIPS 180-4标准实现，确保与标准SHA-256结果一致
   * @param text 要哈希的文本
   * @returns 哈希后的十六进制字符串
   */
  private static fallbackSha256(text: string): string {
    // SHA-256常量
    const K: number[] = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5,
      0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
      0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
      0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7,
      0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
      0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3,
      0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5,
      0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
      0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];

    // 辅助函数
    const rotateRight = (n: number, s: number): number => {
      return (n >>> s) | (n << (32 - s));
    };

    const sigma0 = (x: number): number => {
      return rotateRight(x, 7) ^ rotateRight(x, 18) ^ (x >>> 3);
    };

    const sigma1 = (x: number): number => {
      return rotateRight(x, 17) ^ rotateRight(x, 19) ^ (x >>> 10);
    };

    const capsSigma0 = (x: number): number => {
      return rotateRight(x, 2) ^ rotateRight(x, 13) ^ rotateRight(x, 22);
    };

    const capsSigma1 = (x: number): number => {
      return rotateRight(x, 6) ^ rotateRight(x, 11) ^ rotateRight(x, 25);
    };

    const ch = (x: number, y: number, z: number): number => {
      return (x & y) ^ (~x & z);
    };

    const maj = (x: number, y: number, z: number): number => {
      return (x & y) ^ (x & z) ^ (y & z);
    };

    // 将字符串转换为字节数组
    const utf8Encode = (str: string): number[] => {
      const result: number[] = [];
      for (let i = 0; i < str.length; i++) {
        let charCode = str.charCodeAt(i);
        if (charCode < 0x80) {
          result.push(charCode);
        } else if (charCode < 0x800) {
          result.push(0xc0 | (charCode >> 6));
          result.push(0x80 | (charCode & 0x3f));
        } else if (charCode < 0x10000) {
          result.push(0xe0 | (charCode >> 12));
          result.push(0x80 | ((charCode >> 6) & 0x3f));
          result.push(0x80 | (charCode & 0x3f));
        } else {
          result.push(0xf0 | (charCode >> 18));
          result.push(0x80 | ((charCode >> 12) & 0x3f));
          result.push(0x80 | ((charCode >> 6) & 0x3f));
          result.push(0x80 | (charCode & 0x3f));
        }
      }
      return result;
    };

    // 填充消息
    const bytes = utf8Encode(text);
    const bitLength = bytes.length * 8;
    
    // 添加1位和0位
    bytes.push(0x80);
    
    // 添加0位直到长度 ≡ 56 (mod 64)
    while ((bytes.length % 64) !== 56) {
      bytes.push(0x00);
    }
    
    // 添加原始长度（大端序64位）
    for (let i = 7; i >= 0; i--) {
      bytes.push((bitLength >>> (8 * i)) & 0xff);
    }

    // 初始化哈希值（初始向量）
    let h0 = 0x6a09e667;
    let h1 = 0xbb67ae85;
    let h2 = 0x3c6ef372;
    let h3 = 0xa54ff53a;
    let h4 = 0x510e527f;
    let h5 = 0x9b05688c;
    let h6 = 0x1f83d9ab;
    let h7 = 0x5be0cd19;

    // 处理每个512位块
    for (let i = 0; i < bytes.length; i += 64) {
      const w = new Array(64);
      
      // 前16个字直接从消息块中获取
      for (let j = 0; j < 16; j++) {
        w[j] = (bytes[i + j * 4] << 24) | 
               (bytes[i + j * 4 + 1] << 16) | 
               (bytes[i + j * 4 + 2] << 8) | 
               bytes[i + j * 4 + 3];
      }
      
      // 扩展剩余的48个字
      for (let j = 16; j < 64; j++) {
        w[j] = (sigma1(w[j - 2]) + w[j - 7] + sigma0(w[j - 15]) + w[j - 16]) >>> 0;
      }
      
      // 初始化工作变量
      let a = h0, b = h1, c = h2, d = h3;
      let e = h4, f = h5, g = h6, h = h7;
      
      // 主压缩循环
      for (let j = 0; j < 64; j++) {
        const t1 = (h + capsSigma1(e) + ch(e, f, g) + K[j] + w[j]) >>> 0;
        const t2 = (capsSigma0(a) + maj(a, b, c)) >>> 0;
        h = g;
        g = f;
        f = e;
        e = (d + t1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (t1 + t2) >>> 0;
      }
      
      // 更新哈希值
      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + h) >>> 0;
    }

    // 将哈希值转换为十六进制字符串
    const toHex = (n: number): string => {
      let result = '';
      for (let i = 7; i >= 0; i--) {
        result += ((n >>> (4 * i)) & 0xf).toString(16);
      }
      return result;
    };

    return (toHex(h0) + toHex(h1) + toHex(h2) + toHex(h3) + 
            toHex(h4) + toHex(h5) + toHex(h6) + toHex(h7));
  }

  /**
   * 将ArrayBuffer转换为十六进制字符串
   * @param buffer ArrayBuffer
   * @returns 十六进制字符串
   */
  private static hexString(buffer: ArrayBuffer): string {
    const byteArray = new Uint8Array(buffer);
    return Array.from(byteArray, byte => byte.toString(16).padStart(2, '0')).join('');
  }
}
