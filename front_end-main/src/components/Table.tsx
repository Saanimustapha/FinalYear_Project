import React, { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

interface TableProps {
    columns?: string[];
    columnNames?: string[];
    rows: Record<string, any>[];
    className?: string;
    linksTo?: string;
    setSelectedItem?: (item: any) => void;
    profilePhoto?: boolean;
    numPerPage?: number;
    searchColumnName?: string;
    besideSearchComponent?: React.ReactNode;
    actionsColumn?: boolean; // New prop to enable actions column
}

const Table: React.FC<TableProps> = ({
    columns,
    columnNames,
    rows,
    className,
    linksTo,
    setSelectedItem,
    profilePhoto,
    numPerPage = 10,
    searchColumnName,
    besideSearchComponent,
    actionsColumn = false
}) => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const navigate = useNavigate();
    const searchCol = searchColumnName || Object.keys(rows[0])[1];

    const filterBySearch = (rows: any[]) => {
        return rows?.filter((row) => {
            const cellValue = row[searchCol];
            // Handle React elements by extracting text content
            if (typeof cellValue === 'string') {
                return cellValue.toLowerCase().includes(searchText.toLowerCase());
            } else if (cellValue && typeof cellValue === 'object' && cellValue.props) {
                // For React elements, try to extract text content
                const extractText = (element: any): string => {
                    if (typeof element === 'string') return element;
                    if (typeof element === 'number') return element.toString();
                    if (element && element.props) {
                        if (element.props.children) {
                            if (Array.isArray(element.props.children)) {
                                return element.props.children.map(extractText).join(' ');
                            } else {
                                return extractText(element.props.children);
                            }
                        }
                    }
                    return '';
                };
                const textContent = extractText(cellValue);
                return textContent.toLowerCase().includes(searchText.toLowerCase());
            }
            return false;
        });
    };

    const filteredRows = filterBySearch(rows);
    const numOfPages = Math.ceil(filteredRows?.length / numPerPage);
    const paginatedRows = filteredRows?.slice((currentPage - 1) * numPerPage, currentPage * numPerPage);

    useEffect(() => {
        setCurrentPage(1); // reset to page 1 when search text changes
    }, [searchText]);

    return (
        <div>
            <div className="flex mb-[0.5rem]">
                <div
                    className={`flex mb-1 items-center rounded-full ${isSearchOpen ? 'pr-3' : ''} bg-white whitespace-nowrap duration-300 shadow border border-gray-300 py-2`}
                >
                    <FaSearch
                        onClick={() => { setIsSearchOpen((prev) => !prev); }}
                        className={`text-amber-600 cursor-pointer text-xs duration-300 w-8`}
                    />
                    <input
                        value={searchText}
                        onChange={(e) => { setSearchText(e.target.value); }}
                        placeholder="Search..."
                        className={`text-xs ${isSearchOpen ? 'w-[10rem]' : 'w-[0rem]'} duration-300 appearance-none focus:border-none focus:outline-none`}
                    />
                </div>
                {besideSearchComponent}
            </div>
            <table className={`table-auto bg-white shadow border border-gray-300 w-full text-xs ${className}`}>
                <thead className="capitalize text-[0.75rem]">
                    <tr>
                        {columnNames?.length
                            ? columnNames?.map((column) => (
                                <th key={column} className="px-4 py-2 text-left">{column}</th>
                            ))
                            : columns && (columns?.length > 0)
                                ? columns?.map((column) => (
                                    <th key={column} className="border-x-0 px-4 py-2 text-left">{column}</th>
                                ))
                                : rows?.length > 0 &&
                                Object.keys(rows[0])?.map((column) => (
                                    <th key={column} className="border-x-0 px-4 py-2 text-left">{column}</th>
                                ))}
                    </tr>
                </thead>
                <tbody style={{ fontFamily: "" }}>
                    {columns && (columns?.length > 0)
                        ? paginatedRows?.map((row, index) => (
                            <tr
                                key={index}
                                onClick={() => { if (setSelectedItem) setSelectedItem(row); }}
                                className={`group hover:bg-gray-200/50 ${index % 2 !== 0 ? "bg-gray-100" : ""} cursor-pointer flex-col`}
                            >
                                {columns.map((column) =>
                                    column === "" && profilePhoto ? (
                                        <td key={column} className="flex items-center justify-center border border-gray-300 border-2 border-x-0 px-4 py-2">
                                            <img
                                                src={row["profilePhoto"]}
                                                alt="profile"
                                                className="w-8 h-8 rounded-full object-cover"
                                            />
                                        </td>
                                    ) : column === "" ? (
                                        <td key={column} className="border border-gray-300 border-2 border-x-0 px-4 py-2 text-left flex gap-2">
                                            {row['status'] && (
                                                <span className={`px-2 py-1 rounded-full text-xs ${row.status == "active" ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {row.status == "active" ? 'Active' : 'Inactive'}
                                                </span>
                                            )}
                                        </td>
                                    ) : column === "actions" && actionsColumn ? (
                                        <td key={column} className="border border-gray-300 border-2 border-x-0 px-4 py-2 text-left">
                                            <div className="flex gap-2">
                                                {row[column]}
                                            </div>
                                        </td>
                                    ) : (
                                        <td key={column} className="border border-gray-300 border-2 border-x-0 px-4 py-2 text-left">
                                            {row[column]}
                                        </td>
                                    )
                                )}
                            </tr>
                        ))
                        : rows?.length > 0 &&
                        paginatedRows?.map((row, index) => (
                            <tr
                                key={index}
                                onClick={() => { if (setSelectedItem) setSelectedItem(row); }}
                                className={`hover:bg-gray-200 ${index % 2 !== 0 ? "bg-gray-100" : ""} cursor-pointer flex-col`}
                            >
                                {Object.values(row)?.map((value: any, idx) => (
                                    <td key={idx} className="border border-gray-300 border-2 border-x-0 px-4 py-2 text-left">
                                        {value}
                                    </td>
                                ))}
                            </tr>
                        ))}
                </tbody>
            </table>

            {/* Pagination Controls */}
            {numOfPages > 1 && (
                <div className="flex justify-center mt-4 text-xs gap-2">
                    <button
                        className="px-2 py-1 bg-white border border-gray-300 shadow-sm rounded disabled:opacity-50"
                        onClick={() => setCurrentPage((prev) => prev - 1)}
                        disabled={currentPage === 1}
                    >
                        Prev
                    </button>
                    {[...Array(numOfPages)].map((_, idx) => (
                        <button
                            key={idx}
                            className={`px-2 py-1 border border-gray-300 shadow-sm rounded ${currentPage === idx + 1 ? 'bg-primary text-white' : 'bg-white'}`}
                            onClick={() => setCurrentPage(idx + 1)}
                        >
                            {idx + 1}
                        </button>
                    ))}
                    <button
                        className="px-2 py-1 bg-white border border-gray-300 shadow-sm rounded disabled:opacity-50"
                        onClick={() => setCurrentPage((prev) => prev + 1)}
                        disabled={currentPage === numOfPages}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
};

export default Table;
