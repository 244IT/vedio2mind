import {useMemo} from "react"
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from "reactflow"
import type {Node, Edge} from "reactflow"
import "reactflow/dist/style.css"
import {Brain} from "lucide-react"

interface MindMapNode {
  id: string
  label: string
  children?: MindMapNode[]
}

interface MindMapProps {
  data: MindMapNode
}

export function MindMap({data}: MindMapProps) {
  const {nodes: initialNodes, edges: initialEdges} = useMemo(() => {
    const nodes: Node[] = []
    const edges: Edge[] = []
    let nodeId = 0

    const processNode = (
      node: MindMapNode,
      level: number,
      parentId?: string,
      index: number = 0,
      siblingsCount: number = 1,
    ) => {
      const id = `node-${nodeId++}`
      const x = level * 300
      const y = index * 150 - ((siblingsCount - 1) * 150) / 2

      const nodeStyle = {
        background:
          level === 0
            ? "linear-gradient(135deg, #06b6d4 0%, #a855f7 100%)"
            : level === 1
              ? "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)"
              : "linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%)",
        color: "#fff",
        border:
          level === 0
            ? "2px solid #22d3ee"
            : "1px solid rgba(34, 211, 238, 0.3)",
        borderRadius: "12px",
        padding: "16px 24px",
        fontSize: level === 0 ? "18px" : "14px",
        fontWeight: level === 0 ? "600" : "500",
        boxShadow:
          level === 0
            ? "0 0 30px rgba(34, 211, 238, 0.4)"
            : "0 0 15px rgba(139, 92, 246, 0.3)",
      }

      nodes.push({
        id,
        data: {label: node.label},
        position: {x, y},
        style: nodeStyle,
        type: "default",
      })

      if (parentId) {
        edges.push({
          id: `edge-${parentId}-${id}`,
          source: parentId,
          target: id,
          animated: true,
          style: {
            stroke: level === 1 ? "#22d3ee" : "#a855f7",
            strokeWidth: 2,
          },
          type: "smoothstep",
        })
      }

      if (node.children) {
        node.children.forEach((child, childIndex) => {
          processNode(child, level + 1, id, childIndex, node.children!.length)
        })
      }
    }

    processNode(data, 0)
    return {nodes, edges}
  }, [data])

  const [nodes, , onNodesChange] = useNodesState(initialNodes)
  const [edges, , onEdgesChange] = useEdgesState(initialEdges)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Brain className="w-6 h-6 text-purple-400" />
        <h2 className="text-2xl text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
          思维导图
        </h2>
      </div>

      <div className="w-full h-[600px] rounded-lg border-2 border-purple-500/30 bg-black/40 shadow-[0_0_30px_rgba(168,85,247,0.2)] overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          attributionPosition="bottom-left"
          className="bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950"
        >
          <Background
            color="#a855f7"
            gap={16}
            size={1}
            style={{opacity: 0.1}}
          />
          <Controls className="bg-black/60 border border-purple-500/30 rounded-lg shadow-[0_0_15px_rgba(168,85,247,0.3)]" />
          <MiniMap
            className="bg-black/60 border border-purple-500/30 rounded-lg"
            nodeColor={() => "#8b5cf6"}
            maskColor="rgba(0, 0, 0, 0.6)"
          />
        </ReactFlow>
      </div>
    </div>
  )
}
