// src/App.jsx

import React, { useState } from "react";
import ChartGrid from "./components/ChartGrid"; 

function App() {
    const [cols, setCols] = useState(2); 

    // 10개짜리 배열을 100번 반복 -> 1000개 배열 생성
    const make1000 = (pattern) => Array.from({ length: 100 }, () => pattern).flat();
    const x_1000 = Array.from({ length: 1000 }, (_, i) => i + 1);

    // --- 데이터 정의 (1,000개) ---
    const appChartData1 = {
        temp_A: [{ x_values: x_1000, y_values: make1000([23.0, 24.1, 23.5, 24.3, 23.8, 24.0, 24.5, 23.9, 24.2, 24.4]) }],
        temp_B: [{ x_values: x_1000, y_values: make1000([72.1, 71.5, 73.0, 72.5, 71.9, 73.5, 72.8, 73.1, 72.0, 72.7]) }],
        temp_C: [{ x_values: x_1000, y_values: make1000([5.5, 5.8, 6.0, 6.2, 6.5, 6.4, 6.1, 5.9, 5.7, 5.5]) }],
        // 차트 개수를 늘려 4열 테스트를 하고 싶다면 아래 주석 해제
        // temp_D: [{ x_values: x_1000, y_values: make1000([88.0, 89.2, 90.5, 91.1, 90.9, 89.9, 89.5, 90.1, 90.3, 90.7]) }],
    };

    const appChartData2 = {
        temp_A: [{ x_values: x_1000, y_values: make1000([22.5, 23.5, 22.9, 23.8, 23.1, 23.5, 24.0, 23.4, 23.7, 23.9]) }],
        temp_B: [{ x_values: x_1000, y_values: make1000([73.5, 74.0, 74.5, 73.9, 74.2, 74.5, 74.8, 74.1, 74.4, 75.0]) }],
        temp_C: [{ x_values: x_1000, y_values: make1000([91.0, 92.2, 93.5, 94.1, 93.9, 92.9, 92.5, 93.1, 93.3, 93.7]) }],
        // temp_D: [{ x_values: x_1000, y_values: make1000([91.0, 92.2, 93.5, 94.1, 93.9, 92.9, 92.5, 93.1, 93.3, 93.7]) }],
    };

    const chartDataList = [
        { name: "Source 1", data: appChartData1 },
        { name: "Source 2", data: appChartData2 },
    ];

    const handleColsChange = (event) => {
        setCols(Number(event.target.value)); 
    };

    // 💡 1열 ~ 4열 옵션 고정
    const colOptions = [1, 2, 3, 4];

    return (
        <div
            style={{
                padding: "20px",
                width: "100%",
                maxWidth: "1400px", // 4열일 때 좁지 않도록 너비 확장
                margin: "0 auto",
            }}
        >
            <h1>데이터 비교 시각화 (1,000개 데이터)</h1>

            <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center' }}>
                <label htmlFor="col-select" style={{ marginRight: '10px', fontWeight: 'bold' }}>
                    차트 배치 열 개수:
                </label>
                <select 
                    id="col-select" 
                    value={cols} 
                    onChange={handleColsChange}
                    style={{ padding: '5px', borderRadius: '4px' }}
                >
                    {colOptions.map(num => (
                        <option key={num} value={num}>
                            {num}열 보기
                        </option>
                    ))}
                </select>
                <span style={{ marginLeft: '20px' }}>
                    현재 **{cols}열**로 배치되었습니다.
                </span>
            </div>
            
            <ChartGrid chartDataList={chartDataList} cols={cols} /> 

        </div>
    );
}

export default App;