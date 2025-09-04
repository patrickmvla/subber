import SparkMD5 from "spark-md5";

const CHUNK_SIZE = 65536; // 64kb

export const calculateHash = async (file: File): Promise<string> => {
  const fileSize = file.size;
  const head = file.slice(0, CHUNK_SIZE);
  const tail = file.slice(fileSize - CHUNK_SIZE, fileSize);

  const headBuffer = await head.arrayBuffer();
  const tailBuffer = await tail.arrayBuffer();

  const longFileSize = BigInt(fileSize);
  const fileSizeBuffer = new ArrayBuffer(8);
  const view = new DataView(fileSizeBuffer);
  view.setBigUint64(0, longFileSize, true); // little-endian

  const spark = new SparkMD5.ArrayBuffer();
  spark.append(fileSizeBuffer);
  spark.append(headBuffer);
  spark.append(tailBuffer);

  return spark.end();
};