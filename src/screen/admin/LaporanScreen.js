import React, { useEffect, useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    TouchableOpacity,
    Image,
    Alert
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getLaporanData } from '../../services/laporanService';
import LoadingOverlay from '../../komponen/LoadingOverlay';
import dateFormatter from '../../lib/dateFormatter';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const LOGO_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAACoAAAAsCAYAAAATmimGAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAOdEVYdFNvZnR3YXJlAEZpZ21hnrGWYwAACppJREFUeAHtWHtwVNUZP/e1j7uP7Cu72Tw2m82LkDeJQBIMiQGjCAhFVMYBrVYwo4zalhZbrbZQcLC2o60i7R/VaXG0jO1UYIJDeBhIQlIglGBCIO/nZnezz+zu3d177+nezS6uIQlrdcY/zDfZ2Xvu+Z3v+53vfOf7vg0AC7IgMQsCvgPBYsBwxPESw6JcCkwJKIp2gO9A0BgwSF6mYf2o6bpxBS8Vi3HNty54DBgkU46Ox3t01VfNox3BMQSxCxLBry4qytSwohy7x5xSEJeaRCbwlsgZXMtAr2PMOH6cFQtPHWhquxhexzmEmaloXtFqtaoinchf39rj4vAGuTxZi2G2JovFFbUeRunjjNDhMV6RnS18s+LuZ4/ZXP9u6+3Frt3sc7CYn+Imy/RaVUWKYd3dCPlrZmhYASDp5i98xOPb6+vrwbQTafA1BM8Kkl2blbVUrweCcqXswReL857Ry2SysDJwb15eSphkaNz/VN3pbTU1BdzzR+s2/PV4aTlclpycOZ+RL2q3dDUUFsPPS0vgB49tPhB+fSvM7hhvZWVlUplUqheK+FgGWaIuzC297w/t1957Oj33Z9yOXytdsv0NQ/pQy8OPtXLj16vW7Om82lFdQIPns1UqSaIn8IQfgqHWkZGbc5gIncp/XINreYQABCgXTO837dq/suau4Gs2ZqItLS1WFUmaUZpRp6mFWQcbG+o45c1Ox8UP165u2sgXHWobMT73r5vdw3tyijIRq21DCx+/3+V2+HfGpbyBAeTYOEFdmWEvOuS4sEGfaG7uZcVxFgWDI9DphFko/91obEw32Ge3UzpcpiugeO/V6HQGTrk7MHVabvOW3wDY4acvt77TPDh4fLlBc/Csw/z6ld5hQaVQCVOlPK1t0vx5u8keIcqWp6fnqVQq8QwTIc+5IDXiY1HAIDRQO6hCvV4vCG/kjkRDu1mpSFFPeK0fHuy8uPTHRct6S7Ra0qVUuh1adWBz09mtHCZeLMb0cmmN1+M4JZSimXqZtK4F+N92gcAjY140cuzEYoX2Hsv0RbxNaIxkUAwHgoAXIYQBIgXHJZG5O3o0T63WCATExk+NRqbT6bS22kbX1qXnDl66dCngHrQwWzUFJIfLSpRn+Hqt3rNms/GxpOSciYlxsK+9/TQpk6atiVcmcJgXqioPDAyNnZnLloj2KwgEguAfYBk/y/PiMcco1PMlZaPmiW57UIJj/Dfnmo9TFPXa4eKqq5P02H6H0lfDwVdAsrLJ4+wKrZqyr7MIQl6EkwxRnxFAf/l6bvHLSR6obJjo43LxzLTIjVGhz6tAGRrQQhygGOZXjF63x0oUTbJ6Urut9onwmMtr+HMXz79z0Nn9QxMQKB9Iz9/ATQhQvMQibvOPbsEBH6F8rRwz0+eO/m4US3vT9dnbNrVdm4bmM6zM4sGfHSRXidhA3GBgA/Yg2nCBvjdR6KS/pQy8OPtXLj16vW7Om82lFdQIPns1UqSaIn8IQfgqHWkZGbc5gIncp/XINreYQABCgXTO837dq/suau4Gs2ZqItLS1WFUmaUZpRp6mFWQcbG+o45c1Ox8UP165u2sgXHWobMT73r5vdw3tyijIRq21DCx+/3+V2+HfGpbyBAeTYOEFdmWEvOuS4sEGfaG7uZcVxFgWDI9DphFko/91obEw32Ge3UzpcpiugeO/V6HQGTrk7MHVabvOW3wDY4acvt77TPDh4fLlBc/Csw/z6ld5hQaVQCVOlPK1t0vx5u8keIcqWp6fnqVQq8QwTIc+5IDXiY1HAIDRQO6hCvV4vCG/kjkRDu1mpSFFPeK0fHuy8uPTHRct6S7Ra0qVUuh1adWBz09mtHCZeLMb0cmmN1+M4JZSimXqZtK4F+N92gcAjY140cuzEYoX2Hsv0RbxNaIxkUAwHgoAXIYQBIgXHJZG5O3o0T63WCATExk+NRqbT6bS22kbX1qXnDl66dCngHrQwWzUFJIfLSpRn+Hqt3rNms/GxpOSciYlxsK+9/TQpk6atiVcmcJgXqioPDAyNnZnLloj2KwgEguAfYBk/y/PiMcco1PMlZaPmiW57UIJj/Dfnmo9TFPXa4eKqq5P02H6H0lfDwVdAsrLJ4+wKrZqyr7MIQl6EkwxRnxFAf/l6bvHLSR6obJjo43LxzLTIjVGhz6tAGRrQQhygGOZXjF63x0oUTbJ6Urut9onwmMtr+HMXz79z0Nn9QxMQKB9Iz9/ATQhQvMQibvOPbsEBH6F8rRwz0+eO/m4US3vT9dnbNrVdm4bmM6zM4sGfHSRXidhA3GBgA/Yg2nCBvjdR6KS/pQy8OPtXLj16vW7Om82lFdQIPns1UqSaIn8IQfgqHWkZGbc5gIncp/XINreYQABCgXTO837dq/suau4Gs2ZqItLS1WFUmaUZpRp6mFWQcbG+o45c1Ox8UP165u2sgXHWobMT73r5vdw3tyijIRq21DCx+/3+V2+HfGpbyBAeTYOEFdmWEvOuS4sEGfaG7uZcVxFgWDI9DphFko/91obEw32Ge3UzpcpiugeO/V6HQGTrk7MHVabvOW3wDY4acvt77TPDh4fLlBc/Csw/z6ld5hQaVQCVOlPK1t0vx5u8keIcqWp6fnqVQq8QwTIc+5IDXiY1HAIDRQO6hCvV4vCG/kjkRDu1mpSFFPeK0fHuy8uPTHRct6S7Ra0qVUuh1adWBz09mtHCZeLMb0cmmN1+M4JZSimXqZtK4F+N92gcAjY140cuzEYoX2Hsv0RbxNaIxkUAwHgoAXIYQBIgXHJZG5O3o0T63WCATExk+NRqbT6bS22kbX1qXnDl66dCngHrQwWzUFJIfLSpRn+Hqt3rNms/GxpOSciYlxsK+9/TQpk6atiVcmcJgXqioPDAyNnZnLloj2KwgEguAfYBk/y/PiMcco1PMlZaPmiW57UIJj/Dfnmo9TFPXa4eKqq5P02H6H0lfDwVdAsrLJ4+wKrZqyr7MIQl6EkwxRnxFAf/l6bvHLSR6obJjo43LxzLTIjVGhz6tAGRrQQhygGOZXjF63x0oUTbJ6Urut9onwmMtr+HMXz79z0Nn9QxMQKB9Iz9/ATQhQvMQibvOPbsEBH6F8rRwz0+eO/m4US3vT9dnbNrVdm4bmM6zM4sGfHSRXidhA3GBgA/Yg2nCBvjdR6KS/pQy8OPtXLj16vW7Om82lFdQIPns1UqSaIn8IQfgqHWkZGbc5gIncp/XINreYQABCgXTO837dq/suau4Gs2ZqItLS1WFUmaUZpRp6mFWQcbG+o45c1Ox8UP165u2sgXHWobMT73r5vdw3tyijIRq21DCx+/3+V2+HfGpbyBAeTYOEFdmWEvOuS4sEGfaG7uZcVxFgWDI9DphFko/91obEw32Ge3UzpcpiugeO/V6HQGTrk7MHVabvOW3wDY4acvt77TPDh4fLlBc/Csw/z6ld5hQaVQCVOlPK1t0vx5u8keIcqWp6fnqVQq8QwTIc+5IDXiY1HAIDRQO6hCvV4vCG/kjkRDu1mpSFFPeK0fHuy8uPTHRct6S7Ra0qVUuh1adWBz09mtHCZeLMb0cmmN1+M4JZSimXqZtK4F+N92gcAjY140cuzEYoX2Hsv0RbxNaIxkUAwHgoAXIYQBIgXHJZG5O3o0T63WCATExk+NRqbT6bS22kbX1qXnDl66dCngHrQwWzUFJIfLSpRn+Hqt3rNms/GxpOSciYlxsK+9/TQpk6atiVcmcJgXqioPDAyNnZnLloj2KwgEguAfYBk/y/PiMcco1PMlZaPmiW57UIJj/Dfnmo9TFPXa4eKqq5P02H6H0lfDwVdAsrLJ4+wKrZqyr7MIQl6EkwxRnxFAf/l6bvHLSR6obJjo43LxzLTIjVGhz6tAGRrQQhygGOZXjF63x0oUTbJ6Urut9onwmMtr+HMXz79z0Nn9QxMQKB9Iz9/ATQhQvMQibvOPbsEBH6F8rRwz0+eO/m4US3vT9dnbNrVdm4bmM6zM4sGfHSRXidhA3GBgA/Yg2nCBvjdR6KS/pQy8OPtXLj16vW7Om82lFdQIPns1UqSaIn8IQfgqHWkZGbc5gIncp/XINreYQABCgXTO837dq/suau4Gs2ZqItLS1WFUmaUZpRp6mFWQcbG+o45c1Ox8UP165u2sgXHWobMT73r5vdw3tyijIRq21DCx+/3+V2+HfGpbyBAeTYOEFdmWEvOuS4sEGfaG7uZcVxFgWDI9DphFko/91obEw32Ge3UzpcpiugeO/V6HQGTrk7MHVabvOW3wDY4acvt77TPDh4fLlBc/Csw/z6ld5hQaVQCVOlPK1t0vx5u8keIcqWp6fnqVQq8QwTIc+5IDXiY1HAIDRQO6hCvV4vCG/kjkRDu1mpSFFPeK0fHuy8uPTHRct6S7Ra0qVUuh1adWBz09mtHCZeLMb0cmmN1+M4JZSimXqZtK4F+N92gcAjY140cuzEYoX2Hsv0RbxNaIxkUAwHgoAXIYQBIgXHJZG5O3o0T63WCATExk+NRqbT6bS22kbX1qXnDl66dCngHrQwWzUFJIfLSpRn+Hqt3rNms/GxpOSciYlxsK+9/TQpk6atiVcmcJgXqioPDAyNnZnLloj2KwgEguAfYBk/y/PiMcco1PMlZaPmiW57UIJj/Dfnmo9TFPXa4eKqq5P02H6H0lfDwVdAsrLJ4+wKrZqyr7MIQl6EkwxRnxFAf/l6bvHLSR6obJjo43LxzLTIjVGhz6tAGRrQQhygGOZXjF63x0oUTbJ6Urut9onwmMtr+HMXz79z0Nn9QxMQKB9Iz9/ATQhQvMQibvOPbsEBH6F8rRwz0+eO/m4US3vT9dnbNrVdm4bmM6zM4sGfHSRXidhA3GBgA/Yg2nCBvjdR6KS/pQy8OPtXLj16vW7Om82lFdQIPns1UqSaIn8IQfgqHWkZGbc5gIncp/XINreYQABCgXTO837dq/suau4Gs2ZqItLS1WFUmaUZpRp6mFWQcbG+o45c1Ox8UP165u2sgXHWobMT73r5vdw3tyijIRq21DCx+/3+V2+HfGpbyBAeTYOEFdmWEvOuS4sEGfaG7uZcVxFgWDI9DphFko/91obEw32Ge3UzpcpiugeO/V6HQGTrk7MHVabvOW3wDY4acvt77TPDh4fLlBc/Csw/z6ld5hQaVQCVOlPK1t0vx5u8keIcqWp6fnqVQq8QwTIc+5IDXiY1HAIDRQO6hCvV4vCG/kjkRDu1mpSFFPeK0fHuy8uPTHRct6S7Ra0qVUuh1adWBz09mtHCZeLMb0cmmN1+M4JZSimXqZtK4F+N92gcAjY140cuzEYoX2Hsv0RbxNaIxkUAwHgoAXIYQBIgXHJZG5O3o0T63WCATExk+NRqbT6bS22kbX1qXnDl66dCngHrQwWzUFJIfLSpRn+Hqt3rNms/GxpOSciYlxsK+9/TQpk6atiVcmcJgXqioPDAyNnZnLloj2KwgEguAfYBk/y/PiMcco1PMlZaPmiW57UIJj/Dfnmo9TFPXa4eKqq5P02H6H0lfDwVdAsrLJ4+wKrZqyr7MIQl6EkwxRnxFAf/l6bvHLSR6obJjo43LxzLTIjVGhz6tAGRrQQhygGOZXjF63x0oUTbJ6Urut9onwmMtr+HMXz79z0Nn9QxMQKB9Iz9/ATQhQvMQibvOPbsEBH6F8rRwz0+eO/m4US3vT9dnbNrVdm4bmM6zM4sGfHSRXidhA3GBgA/Yg2nCBvjdR6KS/pQy8OPtXLj16vW7Om82lFdQIPns1UqSaIn8IQfgqHWkZGbc5gIncp/XINreYQABCgXTO837dq/suau4Gs2ZqItLS1WFUmaUZpRp6mFWQcbG+o45c1Ox8UP165u2sgXHWobMT73r5vdw3tyijIRq21DCx+/3+V2+HfGpbyBAeTYOEFdmWEvOuS4sEGfaG7uZcVxFgWDI9DphFko/91obEw32Ge3UzpcpiugeO/V6HQGTrk7MHVabvOW3wDY4acvt77TPDh4fLlBc/Csw/z6ld5hQaVQCVOlPK1t0vx5u8keIcqWp6fnqVQq8QwTIc+5IDXiY1HAIDRQO6hCvV4vCG/kjkRDu1mpSFFPeK0fHuy8uPTHRct6S7Ra0qVUuh1adWBz09mtHCZeLMb0cmmN1+M4JZSimXqZtK4F+N92gcAjY140cuzEYoX2Hsv0RbxNaIxkUAwHgoAXIYQBIgXHJZG5O3o0T63WCATExk+NRqbT6bS22kbX1qXnDl66dCngHrQwWzUFJIfLSpRn+Hqt3rNms/GxpOSciYlxsK+9/TQpk6atiVcmcJgXqioPDAyNnZnLloj2KwgEguAfYBk/y/PiMcco1PMlZaPmiW57UIJj/Dfnmo9TFPXa4eKqq5P02H6H0lfDwVdAsrLJ4+wKrZqyr7MIQl6EkwxRnxFAf/l6bvHLSR6obJjo43LxzLTIjVGhz6tAGRrQQhygGOZXjF63x0oUTbJ6Urut9onwmMtr+HMXz79z0Nn9QxMQKB9Iz9/ATQhQvMQibvOPbsEBH6F8rRwz0+eO/m4US3vT9dnbNrVdm4bmM6zM4sGfHSRXidhA3GBgA/Yg2nCBvjdR6KS/pQy8OPtXLj16vW7Om82lFdQIPns1UqSaIn8IQfgqHWkZGbc5gIncp/XINreYQABCgXTO837dq/suau4Gs2ZqItLS1WFUmaUZpRp6mFWQcbG+o45c1Ox8UP165u2sgXHWobMT73r5vdw3tyijIRq21DCx+/3+V2+HfGpbyBAeTYOEFdmWEvOuS4sEGfaG7uZcVxFgWDI9DphFko/91obEw32Ge3UzpcpiugeO/V6HQGTrk7MHVabvOW3wDY4acvt77TPDh4fLlBc/Csw/z6ld5hQaVQCVOlPK1t0vx5u8keIcqWp6fnqVQq8QwTIc+5IDXiY1HAIDRQO6hCvVakaePx4q5cK+n5lAIs1D+u9HYmG6wz26ndLhMV0Dx3qvR6gyccnfgGf+oUaXvK6B471VvGZ+H0kUjXjZ3RakaePx4q5cK+n5lAIs1D+u9HYmG6wz26ndLhMV0Dx3qvR6gyccnfgGf+oUaXvK6B471VvGZ+H0kUjXjZ3R1/wD6wIhz7g022gAAAAAElFTkSuQmCC';

export default function LaporanScreen() {
    const [activeFilter, setActiveFilter] = useState('Hari');
    const [tableData, setTableData] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadLaporanData();
    }, [activeFilter]);

    const loadLaporanData = async () => {
        setLoading(true);
        const resData = await getLaporanData(activeFilter)
        setTableData(resData.data);
        setLoading(false);
    }

    const totalPengiriman = tableData ? tableData.length : 0;
    const dalamPengiriman = tableData ? tableData.filter(row => row.status === 'Dalam Perjalanan').length : 0;
    const selesaiPengiriman = tableData ? tableData.filter(row => row.status === 'Selesai').length : 0;

    const handleDownloadPDF = async () => {
        try {
            setLoading(true);
            
            // Build the table rows HTML dynamically
            const rowsHtml = tableData.map((row, index) => {
                const totalHargaBarisIni = row.proses_item?.reduce((sum, item) => {
                    const subTotalPerItem = (item.pack || 0) * (item.harga || 0);
                    return sum + subTotalPerItem;
                }, 0) || 0;

                // Build sub-items for items
                const itemNamaHtml = row.proses_item?.map(item => `<div>${item.nama || '-'}</div>`).join('') || '-';
                const itemQtyHtml = row.proses_item?.map(item => `<div>${item.qty || 0}</div>`).join('') || '-';
                const itemPackHtml = row.proses_item?.map(item => `<div>${item.pack || 0}</div>`).join('') || '-';
                const itemHargaHtml = row.proses_item?.map(item => `<div>Rp ${(item.harga || 0).toLocaleString('id-ID')}</div>`).join('') || '-';
                const itemSubTotalHtml = row.proses_item?.map(item => {
                    const subTotal = (item.pack || 0) * (item.harga || 0);
                    return `<div>Rp ${subTotal.toLocaleString('id-ID')}</div>`;
                }).join('') || '-';

                return `
                    <tr>
                        <td class="cell-center">${index + 1}</td>
                        <td>${row.profiles?.nama || '-'}</td>
                        <td>${row.customer || '-'}</td>
                        <td>${row.locations?.alamat || '-'}</td>
                        <td><div class="inner-row">${itemNamaHtml}</div></td>
                        <td class="cell-center"><div class="inner-row">${itemQtyHtml}</div></td>
                        <td class="cell-center"><div class="inner-row">${itemPackHtml}</div></td>
                        <td class="cell-right"><div class="inner-row">${itemHargaHtml}</div></td>
                        <td class="cell-right"><div class="inner-row">${itemSubTotalHtml}</div></td>
                        <td class="cell-right">Rp ${totalHargaBarisIni.toLocaleString('id-ID')}</td>
                        <td class="cell-center">${dateFormatter(row.tgl_penggiriman)}</td>
                        <td class="cell-center"><span class="status-badge status-${(row.status || '').toLowerCase().replace(/\s+/g, '-')}">${row.status || '-'}</span></td>
                    </tr>
                `;
            }).join('');

            // Format current date for display
            const tanggalCetak = new Date().toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });

            // HTML content with base64 logo and clean print layout
            const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>Laporan Pengiriman - CV. AULIA MADINA</title>
                <style>
                    @page {
                        size: A4 landscape;
                        margin: 10mm;
                    }
                    body {
                        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                        color: #334155;
                        margin: 0;
                        padding: 0;
                        font-size: 10px;
                        background-color: #fff;
                    }
                    .header {
                        display: flex;
                        flex-direction: row;
                        align-items: center;
                        justify-content: space-between;
                        margin-bottom: 15px;
                        border-bottom: 2px solid #000000;
                        padding-bottom: 10px;
                    }
                    .logo-section {
                        display: flex;
                        align-items: center;
                    }
                    .logo {
                        width: 55px;
                        height: auto;
                        margin-right: 12px;
                    }
                    .title-section {
                        display: flex;
                        flex-direction: column;
                    }
                    .company-subtitle {
                        font-size: 8px;
                        font-weight: 500;
                        letter-spacing: 1px;
                        margin: 0;
                        text-transform: uppercase;
                    }
                    .company-title {
                        font-size: 26px;
                        font-weight: 900;
                        color: #000000;
                        margin: 0;
                        line-height: 1.1;
                    }
                    .report-info {
                        text-align: right;
                    }
                    .report-title {
                        font-size: 16px;
                        font-weight: 700;
                        color: #0a56b2;
                        margin: 0;
                    }
                    .report-filter {
                        font-size: 11px;
                        font-weight: 600;
                        color: #475569;
                        margin: 2px 0 0 0;
                    }
                    .report-date {
                        font-size: 9px;
                        color: #64748b;
                        margin: 2px 0 0 0;
                    }
                    
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-bottom: 15px;
                    }
                    th {
                        background-color: #60a5fa;
                        color: #1e293b;
                        font-weight: 600;
                        text-align: left;
                        padding: 8px 6px;
                        border: 1px solid #cbd5e1;
                        font-size: 10px;
                    }
                    td {
                        padding: 8px 6px;
                        border: 1px solid #e2e8f0;
                        vertical-align: middle;
                        font-size: 9.5px;
                    }
                    tr:nth-child(even) {
                        background-color: #f8fafc;
                    }
                    .cell-center {
                        text-align: center;
                    }
                    .cell-right {
                        text-align: right;
                        white-space: nowrap;
                    }
                    .inner-row {
                        line-height: 1.4;
                    }
                    .inner-row div {
                        padding: 1px 0;
                    }
                    .inner-row div:not(:last-child) {
                        border-bottom: 1px solid #f1f5f9;
                    }
                    .status-badge {
                        display: inline-block;
                        padding: 2px 6px;
                        border-radius: 4px;
                        font-size: 8px;
                        font-weight: 600;
                        text-transform: uppercase;
                    }
                    .status-selesai {
                        background-color: #d1fae5;
                        color: #065f46;
                    }
                    .status-dalam-perjalanan {
                        background-color: #fef3c7;
                        color: #92400e;
                    }
                    
                    /* Summary Cards Styling */
                    .summary-container {
                        display: flex;
                        justify-content: flex-end;
                        gap: 10px;
                        margin-top: 15px;
                    }
                    .card {
                        border: 1px solid #cbd5e1;
                        border-radius: 6px;
                        padding: 8px 12px;
                        width: 130px;
                        background-color: #f8fafc;
                        text-align: center;
                    }
                    .card-value {
                        font-size: 14px;
                        font-weight: 700;
                        color: #1e293b;
                        margin: 0;
                    }
                    .card-label {
                        font-size: 9px;
                        color: #64748b;
                        font-weight: 500;
                        margin-top: 2px;
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="logo-section">
                        <img class="logo" src="data:image/png;base64,${LOGO_BASE64}" alt="Logo" />
                        <div class="title-section">
                            <span class="company-subtitle">CV. AULIA MADINA</span>
                            <h1 class="company-title">Broiler</h1>
                        </div>
                    </div>
                    <div class="report-info">
                        <h2 class="report-title">LAPORAN PENGIRIMAN</h2>
                        <p class="report-date">Dicetak pada: ${tanggalCetak}</p>
                    </div>
                </div>
                
                <table>
                    <thead>
                        <tr>
                            <th style="width: 3%; text-align: center;">No</th>
                            <th style="width: 10%;">Nama Driver</th>
                            <th style="width: 8%;">Customer</th>
                            <th style="width: 11%;">Alamat</th>
                            <th style="width: 11%;">Nama Item</th>
                            <th style="width: 5%; text-align: center;">Qty (kg)</th>
                            <th style="width: 5%; text-align: center;">Pack</th>
                            <th style="width: 8%; text-align: right;">Harga</th>
                            <th style="width: 8%; text-align: right;">Total Harga</th>
                            <th style="width: 9%; text-align: right;">Jumlah</th>
                            <th style="width: 14%; text-align: center;">Tanggal Kirim</th>
                            <th style="width: 8%; text-align: center;">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
                
                <div class="summary-container">
                    <div class="card">
                        <p class="card-value">${totalPengiriman}</p>
                        <p class="card-label">Total Pengiriman</p>
                    </div>
                    <div class="card">
                        <p class="card-value">${dalamPengiriman}</p>
                        <p class="card-label">Dalam Proses</p>
                    </div>
                    <div class="card">
                        <p class="card-value">${selesaiPengiriman}</p>
                        <p class="card-label">Selesai</p>
                    </div>
                </div>
            </body>
            </html>
            `;

            const { uri } = await Print.printToFileAsync({ html: htmlContent });
            setLoading(false);

            if (uri) {
                await Sharing.shareAsync(uri, {
                    mimeType: 'application/pdf',
                    dialogTitle: 'Unduh Rekapitulasi Laporan',
                    UTI: 'com.adobe.pdf'
                });
            }
        } catch (error) {
            setLoading(false);
            console.error('Error generating PDF:', error);
            Alert.alert('Gagal', 'Terjadi kesalahan saat membuat file PDF.');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <LoadingOverlay visible={loading} message='Memuat...' />
            <View style={styles.headerContainer}>
                <Image source={require('../../../assets/logo.png')} style
                ={{ width: 55   }} />
                <Text style={styles.headerSubTitle}>CV. AULIA MADINA</Text>
                <Text style={styles.headerTitle}>Broiler</Text>
            </View>

            {/* 1. Filter Waktu (Hari / Bulan / Tahun) */}
            <View style={styles.filterWrapper}>
                <View style={styles.filterContainer}>
                    {['Hari', 'Bulan', 'Tahun'].map((filter) => {
                        const cleanFilter = filter.replace('/', '').trim();
                        const isActive = activeFilter === cleanFilter;
                        return (
                            <TouchableOpacity
                                key={filter}
                                style={[styles.filterButton, isActive && styles.filterButtonActive]}
                                onPress={() => setActiveFilter(cleanFilter)}
                            >
                                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                                    {filter}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            {/* 2. Tabel Data dengan Fitur Horizontal & Vertical Scroll */}
            <View style={styles.tableContainer}>
                <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
                    <View>
                        {/* Header Tabel */}
                        <View style={styles.tableHeader}>
                            <Text style={[styles.headerCell, { width: 40 }]}>No</Text>
                            <Text style={[styles.headerCell, { width: 110 }]}>Nama Driver</Text>
                            <Text style={[styles.headerCell, { width: 100 }]}>Customer</Text>
                            <Text style={[styles.headerCell, { width: 110 }]}>Alamat</Text>
                            <Text style={[styles.headerCell, { width: 110 }]}>Nama Item</Text>
                            <Text style={[styles.headerCell, { width: 80 }]}>Qty (kg)</Text>
                            <Text style={[styles.headerCell, { width: 80 }]}>Pack</Text>
                            <Text style={[styles.headerCell, { width: 110 }]}>Harga</Text>
                            <Text style={[styles.headerCell, { width: 110 }]}>Total Harga</Text>
                            <Text style={[styles.headerCell, { width: 110 }]}>Jumlah</Text>
                            <Text style={[styles.headerCell, { width: 110 }]}>Tanggal Kirim</Text>
                            <Text style={[styles.headerCell, { width: 80 }]}>Status</Text>
                        </View>

                        {/* Isi Baris Tabel */}
                        <ScrollView showsVerticalScrollIndicator={false}>
                            {tableData.map((row, index) => {

                                // 💡 LOGIKA: Hitung "Total Harga" (Penjumlahan dari semua Sub Total di baris ini)
                                const totalHargaBarisIni = row.proses_item?.reduce((sum, item) => {
                                    const subTotalPerItem = (item.pack || 0) * (item.harga || 0);
                                    return sum + subTotalPerItem;
                                }, 0) || 0;

                                return (
                                    <View key={index} style={styles.tableRow}>
                                        <Text style={[styles.bodyCell, { width: 40 }]}>{index + 1}</Text>
                                        <Text style={[styles.bodyCell, { width: 110 }]}>{row.profiles?.nama}</Text>
                                        <Text style={[styles.bodyCell, { width: 100 }]}>{row.customer}</Text>
                                        <Text style={[styles.bodyCell, { width: 110 }]}>{row.locations?.alamat}</Text>

                                        {/* Kolom Nama Item */}
                                        <View style={{ width: 110 }}>
                                            {row.proses_item?.map((item, idx) => (
                                                <Text key={idx} style={styles.bodyCellInner}>{item.nama}</Text>
                                            ))}
                                        </View>

                                        {/* Kolom Qty */}
                                        <View style={{ width: 80 }}>
                                            {row.proses_item?.map((item, idx) => (
                                                <Text key={idx} style={styles.bodyCellInner}>{item.qty}</Text>
                                            ))}
                                        </View>

                                        {/* Kolom Pack */}
                                        <View style={{ width: 80 }}>
                                            {row.proses_item?.map((item, idx) => (
                                                <Text key={idx} style={styles.bodyCellInner}>{item.pack}</Text>
                                            ))}
                                        </View>

                                        {/* 1. Kolom Harga (Menampilkan harga satuan asli, di-looping per item) */}
                                        <View style={{ width: 110 }}>
                                            {row.proses_item?.map((item, idx) => (
                                                <Text key={idx} style={styles.bodyCellInner}>
                                                    Rp {(item.harga || 0).toLocaleString('id-ID')}
                                                </Text>
                                            ))}
                                        </View>

                                        {/* 2. Kolom Sub Total (Hasil pack * harga, di-looping per item) */}
                                        <View style={{ width: 110 }}>
                                            {row.proses_item?.map((item, idx) => {
                                                const subTotal = (item.pack || 0) * (item.harga || 0);
                                                return (
                                                    <Text key={idx} style={styles.bodyCellInner}>
                                                        Rp {subTotal.toLocaleString('id-ID')}
                                                    </Text>
                                                );
                                            })}
                                        </View> 

                                        {/* 3. Kolom Total Harga (Hasil penjumlahan dari semua Sub Total di atas, TIDAK di-looping) */}
                                        <Text style={[styles.bodyCell, { width: 110}]}>
                                            Rp {totalHargaBarisIni.toLocaleString('id-ID')}
                                        </Text>

                                        <Text style={[styles.bodyCell, { width: 110 }]}>{dateFormatter(row.tgl_penggiriman)}</Text>
                                        <Text style={[styles.bodyCell, { width: 80 }]}>{row.status}</Text>
                                    </View>
                                );
                            })}
                        </ScrollView>
                    </View>
                </ScrollView>
            </View>

            {/* 3. Ringkasan Laporan (Cards) */}
            <View style={styles.cardsContainer}>
                <View style={[styles.card, { marginLeft: 0 }]}>
                    <MaterialCommunityIcons name="package-variant-closed" size={20} color="#1d4ed8" />
                    <Text style={styles.cardValue}>{totalPengiriman}</Text>
                    <Text style={styles.cardLabel}>Total Pengiriman</Text>
                </View>
                <View style={styles.card}>
                    <MaterialCommunityIcons name="truck-fast" size={20} color="#d97706" />
                    <Text style={styles.cardValue}>{dalamPengiriman}</Text>
                    <Text style={styles.cardLabel}>Dalam Proses</Text>
                </View>
                <View style={[styles.card, { marginRight: 0 }]}>
                    <Ionicons name="checkmark-circle-outline" size={20} color="#10b981" />
                    <Text style={styles.cardValue}>{selesaiPengiriman}</Text>
                    <Text style={styles.cardLabel}>Selesai</Text>
                </View>
            </View>

            {/* 4. Tombol Unduh Rekapitulasi */}
            <TouchableOpacity
                style={styles.downloadButton}
                onPress={handleDownloadPDF}
            >
                {/* <Download size={18} color="#ffffff" style={{ marginRight: 8 }} /> */}
                <MaterialCommunityIcons name="download" size={18} color="#ffffff" style={{ marginRight: 8 }} />
                <Text style={styles.downloadButtonText}>DOWNLOAD REKAPITULASI</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
        paddingHorizontal: 16,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 15,
        marginTop: 15
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '900',
        color: '#000000',
        marginTop: -8
    },
    imgLogo: {
        width: 10,
        marginBottom: -3
    },
    headerSubTitle: {
        fontSize: 7,
        fontWeight: 500
    },
    // Style Komponen Filter / Segmented Control
    filterWrapper: {
        alignItems: 'center',
        marginBottom: 20,
    },
    filterContainer: {
        flexDirection: 'row',
        borderWidth: 1.5,
        borderColor: '#1e293b',
        borderRadius: 25,
        overflow: 'hidden',
        width: '80%',
    },
    filterButton: {
        flex: 1,
        paddingVertical: 6,
        alignItems: 'center',
        backgroundColor: '#ffffff',
    },
    filterButtonActive: {
        backgroundColor: '#0a56b2', // Warna biru pekat sesuai gambar
    },
    filterText: {
        fontSize: 14,
        color: '#1e293b',
        fontWeight: '500',
    },
    filterTextActive: {
        color: '#ffffff',
        fontWeight: '600',
    },
    // Style Utama Tabel
    tableContainer: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 16,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#60a5fa', // Warna biru langit cerah untuk header
        paddingVertical: 10,
        paddingHorizontal: 8,
    },
    headerCell: {
        color: '#1e293b',
        fontWeight: '600',
        fontSize: 14,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderColor: '#e2e8f0',
        paddingVertical: 10,
        paddingHorizontal: 8,
        alignItems: 'center',
        backgroundColor: '#ffffff',
    },
    bodyCell: {
        fontSize: 13,
        color: '#334155',
    },
    bodyCellInner: {
        fontSize: 13,
        color: '#334155',
        lineHeight: 18,
    },
    // Style Cards Ringkasan Laporan
    cardsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    card: {
        flex: 1,
        backgroundColor: '#f8fafc',
        borderRadius: 8,
        paddingVertical: 10,
        paddingHorizontal: 4,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#cbd5e1',
        marginHorizontal: 4,
        // Shadow effects for iOS & Android
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    cardValue: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1e293b',
        marginTop: 4,
    },
    cardLabel: {
        fontSize: 10,
        color: '#64748b',
        textAlign: 'center',
        marginTop: 2,
        fontWeight: '500',
    },
    // Style Tombol Download
    downloadButton: {
        flexDirection: 'row',
        backgroundColor: '#1d4ed8', // Tombol biru terang stabil
        paddingVertical: 12,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    downloadButtonText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 14,
    },
});