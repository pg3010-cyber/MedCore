output "cluster_name" {
  description = "EKS cluster name"
  value       = aws_eks_cluster.medcore.name
}

output "cluster_endpoint" {
  description = "EKS cluster endpoint URL"
  value       = aws_eks_cluster.medcore.endpoint
}

output "cluster_version" {
  description = "Kubernetes version of the EKS cluster"
  value       = aws_eks_cluster.medcore.version
}

output "kubeconfig_command" {
  description = "Command to update kubeconfig for this cluster"
  value       = "aws eks update-kubeconfig --name ${aws_eks_cluster.medcore.name} --region ${var.region}"
}

output "vpc_id" {
  description = "VPC ID"
  value       = aws_vpc.medcore.id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = aws_subnet.public[*].id
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = aws_subnet.private[*].id
}

output "node_group_arn" {
  description = "EKS node group ARN"
  value       = aws_eks_node_group.medcore.arn
}
