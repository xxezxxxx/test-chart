// src/components/ChartGrid.jsx

import React, { useRef } from 'react';
import ReactECharts from 'echarts-for-react';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

// --- 1. 개별 차트 컴포넌트 (SingleChart) ---
// onChartReady props를 통해 차트 인스턴스를 부모에게 전달합니다.
const SingleChart = ({ chartKey, chartData, onChartReady }) => {
  const getOption = () => {
    
    const seriesData = chartData.map((dataSet) => {
        const seriesName = dataSet.sourceName || `${chartKey} Data`; 

        return {
            name: seriesName,
            type: "line", 
            data: dataSet.y_values, 
            smooth: true, 
            showSymbol: false, 
            lineStyle: {
                width: 2, 
                shadowColor: 'rgba(0, 0, 0, 0.2)', 
                shadowBlur: 5, 
            },
        };
    });

    const xAxisData = chartData.length > 0 ? chartData[0].x_values : [];
    const legendData = seriesData.map(s => s.name);

    return {
      backgroundColor: '#fff', // 💡 엑셀 삽입 시 투명하면 배경이 검게 보일 수 있어 흰색 지정
      title: { 
        text: `${chartKey} 시계열 데이터`,
        left: "center", 
        textStyle: { fontSize: 14 } 
      },
      toolbox: { right: 5, top: 0, feature: { dataZoom: {}, restore: {} } },
      tooltip: { trigger: "axis" },
      legend: { data: legendData, bottom: 5, type: 'scroll' },
      grid: { left: "3%", right: "4%", bottom: 45, top: 40, containLabel: true },
      dataZoom: [{ type: "inside", xAxisIndex: 0 }, { type: "inside", yAxisIndex: 0 }],
      xAxis: { type: "category", name: "Time Step", data: xAxisData, axisLine: { lineStyle: { color: '#ccc' } } },
      yAxis: { type: "value", name: "Value", splitLine: { lineStyle: { type: 'dotted', color: '#eee' } } },
      series: seriesData,
    };
  };

  return (
    <div style={{ padding: "10px", border: "1px solid #eee", backgroundColor: '#fff' }}>
      <ReactECharts
        option={getOption()}
        style={{ height: "300px", width: "100%" }}
        onChartReady={onChartReady} // 💡 차트 생성 완료 시 인스턴스 반환
      />
    </div>
  );
};


// --- 2. 메인 컴포넌트 (ChartGrid) ---
const ChartGrid = ({ chartDataList, cols }) => {
    // 차트 인스턴스들을 저장할 Ref 객체
    const chartInstancesRef = useRef({});

    if (!chartDataList || chartDataList.length === 0) {
        return <div>표시할 차트 데이터가 없습니다.</div>;
    }
    
    // 데이터 가공 로직 (이전과 동일)
    const allKeys = chartDataList.flatMap(data => Object.keys(data.data));
    const uniqueKeys = Array.from(new Set(allKeys));

    const combinedChartData = uniqueKeys.map(key => {
        const combinedSeries = chartDataList.flatMap((source, sourceIndex) => {
            const series = source.data[key];
            if (series) {
                 return series.map(item => ({ 
                     ...item, 
                     sourceName: source.name || `Data Source ${sourceIndex + 1}`
                 }));
            }
            return [];
        });
        return { key, combinedSeries };
    });

    // 💡 엑셀 다운로드 핸들러
    const handleDownloadExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Chart Images');

        sheet.columns = [
            { header: 'Chart Name', key: 'name', width: 30 },
            { header: 'Image', key: 'image', width: 100 } 
        ];

        let currentRow = 2; // 1행은 헤더이므로 2행부터 시작

        for (const { key } of combinedChartData) {
            const chartInstance = chartInstancesRef.current[key];
            
            if (chartInstance) {
                // 1. 차트를 Base64 이미지로 변환
                const base64Image = chartInstance.getDataURL({
                    type: 'png',
                    pixelRatio: 2, // 고화질
                    backgroundColor: '#fff'
                });

                // 2. 엑셀 워크북에 이미지 추가
                const imageId = workbook.addImage({
                    base64: base64Image,
                    extension: 'png',
                });

                // 3. 텍스트 추가
                sheet.getCell(`A${currentRow}`).value = `${key} 차트`;
                
                // 4. 시트에 이미지 배치
                sheet.addImage(imageId, {
                    tl: { col: 1, row: currentRow - 1 }, // B열, 현재 행
                    ext: { width: 600, height: 300 }
                });

                // 다음 차트를 위해 행 간격 띄우기 (이미지 높이 고려)
                currentRow += 16; 
            }
        }

        // 5. 파일 저장
        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), 'All_Charts_Export.xlsx');
    };

    // 스타일 설정
    const gridStyle = {
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gap: '20px', 
        marginTop: '20px'
    };

    return (
        <div>
            {/* 엑셀 다운로드 버튼 */}
            <div style={{ textAlign: 'right', marginBottom: '10px' }}>
                <button 
                    onClick={handleDownloadExcel}
                    style={{
                        backgroundColor: '#28a745', color: 'white', padding: '10px 20px', 
                        border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold'
                    }}
                >
                    📊 전체 차트 엑셀 다운로드 (이미지 포함)
                </button>
            </div>

            <div style={gridStyle}>
                {combinedChartData.map(({ key, combinedSeries }) => (
                    <SingleChart 
                        key={key} 
                        chartKey={key} 
                        chartData={combinedSeries} 
                        // 💡 차트가 로드되면 인스턴스를 ref에 저장
                        onChartReady={(instance) => {
                            chartInstancesRef.current[key] = instance;
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

export default ChartGrid;