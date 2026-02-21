package com.iliyadev.springboot.repositories.chat

import com.iliyadev.springboot.models.chat.Conversation
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param
import org.springframework.stereotype.Repository

@Repository
interface ConversationRepository : JpaRepository<Conversation, Long> {

    @Query("SELECT c FROM Conversation c WHERE c.participant1.id = :userId OR c.participant2.id = :userId ORDER BY c.lastMessageAt DESC")
    fun findByUserId(@Param("userId") userId: Long, pageable: Pageable): Page<Conversation>

    @Query("SELECT c FROM Conversation c WHERE (c.participant1.id = :user1Id AND c.participant2.id = :user2Id) OR (c.participant1.id = :user2Id AND c.participant2.id = :user1Id) ORDER BY c.lastMessageAt DESC")
    fun findByParticipants(@Param("user1Id") user1Id: Long, @Param("user2Id") user2Id: Long): List<Conversation>
    
    @Query("SELECT c FROM Conversation c WHERE c.project.id = :projectId AND c.participant1.id = :p1Id AND c.participant2.id = :p2Id")
    fun findByProjectAndParticipants(@Param("projectId") projectId: Long, @Param("p1Id") p1Id: Long, @Param("p2Id") p2Id: Long): Conversation?

    @Query("SELECT c FROM Conversation c WHERE c.proposal.id = :proposalId")
    fun findByProposalId(@Param("proposalId") proposalId: Long): Conversation?
}
