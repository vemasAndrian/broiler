const dateFormatter = (tgl) => {
  if (!tgl) return '-';

  const date = new Date(tgl);
  
  // Ambil tanggal, bulan, dan tahun
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Bulan dimulai dari 0
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

export default dateFormatter;